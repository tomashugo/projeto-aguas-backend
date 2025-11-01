import {
  download,
  serverError,
  notFound,
  badRequest,
  forbidden,
} from "../../helpers/http/http-helper";
import { type LoadOrder } from "../../../domain/usecases/load-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import path from "path";
import fs from "fs";

export class LoadOrderAttachmentController implements Controller {
  constructor(private readonly loadOrder: LoadOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { path: filePath, root, userContractId } = httpRequest.params;

      if (!filePath) {
        return badRequest(new Error("Path parameter is required"));
      }

      // Parse path: attachments/[orderId]/nomeDoArquivo
      // Handle URL-encoded path
      // Note: URL paths always use forward slashes, regardless of OS
      const decodedPath = decodeURIComponent(filePath);
      const pathParts = decodedPath.split("/").filter(Boolean);

      // Validate path format
      if (pathParts.length < 3 || pathParts[0] !== "attachments") {
        return badRequest(
          new Error(
            "Invalid path format. Expected: attachments/[orderId]/nomeDoArquivo"
          )
        );
      }

      const orderId = pathParts[1];
      const fileName = pathParts.slice(2).join("/");

      // Validate orderId format (basic UUID validation)
      if (!orderId || orderId.length < 10) {
        return badRequest(new Error("Invalid order ID format"));
      }

      // Sanitize orderId to prevent path traversal
      if (orderId.includes("..") || orderId.includes("/") || orderId.includes("\\")) {
        return badRequest(new Error("Invalid order ID"));
      }

      // Load order to verify contractId
      const order = await this.loadOrder.load(orderId);

      if (!order) {
        return notFound(new Error("Order not found"));
      }

      // Authorization check for non-root users
      if (root !== "true") {
        if (!userContractId || order.contractId !== userContractId) {
          return forbidden(
            new Error(
              "You do not have permission to access this attachment"
            )
          );
        }
      }

      // Resolve file path
      const projectRoot = path.resolve(process.cwd());
      const fullFilePath = path.resolve(projectRoot, decodedPath);

      // Security: Ensure file is within attachments directory
      const attachmentsDir = path.resolve(projectRoot, "attachments");
      const attachmentsDirWithSep = attachmentsDir + path.sep;
      if (!fullFilePath.startsWith(attachmentsDirWithSep) && fullFilePath !== attachmentsDir) {
        return badRequest(new Error("Invalid file path"));
      }

      // Check if file exists
      try {
        await fs.promises.access(fullFilePath, fs.constants.R_OK);
      } catch {
        return notFound(new Error("File not found"));
      }

      // Return file for download
      return download(fullFilePath);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

