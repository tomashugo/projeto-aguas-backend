import { type Request, type Response } from "express";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../../presentation/protocols";
import path from "path";
// @ts-expect-error -- mime-types has no types
import * as mime from "mime-types";
import fs from "fs";

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? "uploads");

export const adaptRoute = (controller: Controller) => {
  return async (req: Request, res: Response): Promise<void> => {
    // For wildcard routes, extract path from URL if not in params
    const params = { ...req.params };
    if (!params.path) {
      // For regex routes, Express puts captured groups in numeric keys
      // Check if we have a captured group from regex route
      const paramsAny = req.params as any;
      if (paramsAny[0] !== undefined) {
        params.path = paramsAny[0];
      } else if (req.path) {
        // Fallback: extract path from req.path for regex routes
        const match = req.path.match(/^\/order-attachment\/(.+)$/);
        if (match && match[1]) {
          params.path = match[1];
        }
      }
    }

    // Merge query params first, then middleware params
    // This ensures query params take precedence over middleware params
    // For accountId specifically: if it's in query string, use that; otherwise don't include middleware accountId
    const mergedParams = { ...params, ...req.query };
    // If accountId is in query string, it should be used; otherwise, don't include middleware accountId
    // This prevents middleware accountId from being used as a filter when not explicitly requested
    if (!req.query.accountId && params.accountId) {
      // Remove accountId from middleware params if not in query string
      // This prevents automatic filtering by authenticated user's accountId
      delete mergedParams.accountId;
    }

    const httpRequest: HttpRequest = {
      file: req.file,
      files: req.files as Express.Multer.File[] | undefined,
      body: req.body,
      params: mergedParams,
    };

    const httpResponse: HttpResponse = await controller.handle(httpRequest);

    if (httpResponse.file !== undefined) {
      const safeName = path.basename(httpResponse.file);
      let filePath: string;

      // Se o caminho é absoluto, usa diretamente
      if (path.isAbsolute(httpResponse.file)) {
        filePath = httpResponse.file;
      } else {
        // Se é relativo, assume que está em UPLOAD_DIR
        filePath = path.resolve(UPLOAD_DIR, safeName);
      }

      // Evita path traversal e acessos fora de UPLOAD_DIR, process_uploads ou attachments
      const projectRoot = path.resolve(process.cwd());
      const allowedPaths = [
        path.resolve(projectRoot, "uploads"),
        path.resolve(projectRoot, "process_uploads"),
        path.resolve(projectRoot, "attachments"),
      ];

      const isAllowed = allowedPaths.some(
        (allowedPath) =>
          filePath.startsWith(allowedPath + path.sep) ||
          filePath === allowedPath
      );

      if (!isAllowed) {
        res.status(400).json({ error: "Caminho de arquivo inválido" });
        return;
      }

      try {
        await fs.promises.access(filePath, fs.constants.R_OK);
      } catch {
        res.status(404).json({ error: "Arquivo não encontrado" });
        return;
      }

      const mimetype = mime.lookup(filePath) ?? "application/octet-stream";

      //var mimetype = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

      res.setHeader(
        "Content-Disposition",
        `attachment; filename*=UTF-8''${encodeURIComponent(safeName)}`
      );
      res.setHeader("Content-Type", mimetype);

      //var filestream = fs.createReadStream(file)
      //filestream.pipe(res)

      const filestream = fs.createReadStream(filePath);
      filestream.on("error", () => {
        if (!res.headersSent)
          res.status(500).json({ error: "Falha ao ler o arquivo" });
      });
      filestream.pipe(res);
      return;
    }

    if (httpResponse.statusCode === 200) {
      res.status(httpResponse.statusCode).json(httpResponse.body);
    } else {
      res.status(httpResponse.statusCode).json({
        error: httpResponse.body.message,
      });
    }
  };
};
