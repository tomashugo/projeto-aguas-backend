import multer from "multer";
import fs from "fs";
import path from "path";
import { type Request } from "express";

const ATTACHMENTS_DIR = path.resolve(process.cwd(), "attachments");
if (!fs.existsSync(ATTACHMENTS_DIR)) {
  fs.mkdirSync(ATTACHMENTS_DIR, { recursive: true });
}

// Temporary directory for initial upload (before we know orderId)
const TEMP_ATTACHMENTS_DIR = path.resolve(
  process.cwd(),
  "attachments",
  ".temp"
);
if (!fs.existsSync(TEMP_ATTACHMENTS_DIR)) {
  fs.mkdirSync(TEMP_ATTACHMENTS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Initially save to temp directory, we'll move files after multer processes the form
    // and makes req.body available with the orderId
    cb(null, TEMP_ATTACHMENTS_DIR);
  },
  filename: (req, file, cb) => {
    try {
      // Sanitize filename and preserve extension
      const originalName = file.originalname || "file";
      const safeBase = path.basename(originalName).replace(/[^\w.\-]/g, "_");
      const ext = safeBase.includes(".") ? `.${safeBase.split(".").pop()}` : "";
      const nameWithoutExt = safeBase.replace(ext, "");

      // Generate unique filename: original-name-timestamp-random.ext
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const finalName = `${nameWithoutExt}-${uniqueSuffix}${ext}`;

      cb(null, finalName);
    } catch (error) {
      cb(error as Error, '');
    }
  },
});

// Allowed file types for attachments (images, documents, videos)
const allowedMimeTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/csv",
  "video/mp4",
  "video/mpeg",
  "video/quicktime",
  "video/x-msvideo",
  "video/webm",
  "video/x-matroska",
  "video/3gpp",
  "video/x-flv",
];

export const attachmentsUpload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB per file (increased for videos)
  fileFilter: (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Tipo de arquivo não permitido: ${file.mimetype}. Tipos permitidos: imagens, PDFs, documentos do Office, vídeos.`
        )
      );
    }
  },
});

// Middleware to move files from temp to final destination after multer processes
export const moveAttachmentsToOrderDir = async (
  req: Request,
  res: any,
  next: any
): Promise<void> => {
  try {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      return next();
    }

    // Get orderId from body (now available after multer processed the multipart form)
    const orderId = req.body?.id;

    if (!orderId) {
      console.error(
        "[moveAttachmentsToOrderDir] ERRO: Order ID não encontrado no body"
      );
      // Clean up temp files
      for (const file of req.files as Express.Multer.File[]) {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
      return next(new Error("Order ID is required to upload attachments"));
    }

    // Sanitize orderId to prevent path traversal
    const safeOrderId = orderId.replace(/[^a-zA-Z0-9\-_]/g, "");

    if (!safeOrderId) {
      console.error(
        "[moveAttachmentsToOrderDir] ERRO: Order ID inválido após sanitização"
      );
      // Clean up temp files
      for (const file of req.files as Express.Multer.File[]) {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
      return next(new Error("Invalid order ID"));
    }

    const orderDir = path.join(ATTACHMENTS_DIR, safeOrderId);

    // Create directory if it doesn't exist
    if (!fs.existsSync(orderDir)) {
      fs.mkdirSync(orderDir, { recursive: true });
    }

    // Move files from temp to final destination and update paths
    const movedFiles = [];
    const movedPaths: string[] = []; // Track successfully moved files for cleanup on error

    try {
      const filesArray = req.files as Express.Multer.File[];
      for (let i = 0; i < filesArray.length; i++) {
        const file = filesArray[i];
        if (!file) continue;

        if (file.path && fs.existsSync(file.path)) {
          const finalPath = path.join(orderDir, path.basename(file.path));

          fs.renameSync(file.path, finalPath);
          movedPaths.push(finalPath);

          // Update file object with new path
          file.path = finalPath;
          file.destination = orderDir;

          // Store relative path for database
          const relativePath = path
            .join("attachments", safeOrderId, path.basename(finalPath))
            .replace(/\\/g, "/");
          movedFiles.push(relativePath);
        } else {
          console.warn(
            `[moveAttachmentsToOrderDir] Arquivo não encontrado ou sem path:`,
            file.path
          );
        }
      }
    } catch (moveError) {
      console.error(
        "[moveAttachmentsToOrderDir] ERRO ao mover arquivos:",
        moveError
      );
      console.error(
        "[moveAttachmentsToOrderDir] Stack trace:",
        (moveError as Error).stack
      );

      // Clean up any files that were successfully moved before the error
      for (const movedPath of movedPaths) {
        try {
          if (fs.existsSync(movedPath)) {
            fs.unlinkSync(movedPath);
          }
        } catch (cleanupError) {
          // Log but don't throw - we're already in error handling
          console.error(
            "[moveAttachmentsToOrderDir] Erro ao limpar arquivo movido:",
            cleanupError
          );
        }
      }
      // Clean up remaining temp files
      for (const file of req.files as Express.Multer.File[]) {
        if (
          file.path &&
          fs.existsSync(file.path) &&
          file.path.startsWith(TEMP_ATTACHMENTS_DIR)
        ) {
          try {
            fs.unlinkSync(file.path);
          } catch (cleanupError) {
            console.error(
              "[moveAttachmentsToOrderDir] Erro ao limpar arquivo temporário:",
              cleanupError
            );
          }
        }
      }
      throw moveError;
    }

    // Store relative paths in req.body for the controller
    req.body.attachmentPaths = movedFiles;

    next();
  } catch (error) {
    console.error(
      "[moveAttachmentsToOrderDir] ERRO GERAL no middleware:",
      error
    );
    console.error(
      "[moveAttachmentsToOrderDir] Stack trace:",
      (error as Error)?.stack
    );
    next(error);
  }
};
