import { type LoadUploadById } from "../../../domain/usecases/load-upload-by-id";
import {
  download,
  serverError,
  badRequest,
  notFound,
} from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import fs from "fs";
import path from "path";

export class DownloadUploadLogController implements Controller {
  constructor(private readonly loadUploadById: LoadUploadById) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("Upload ID is required"));
      }

      // Carrega o upload pelo ID
      const upload = await this.loadUploadById.loadById(id);

      if (!upload) {
        return notFound(new Error("Upload not found"));
      }

      // Verifica se o upload tem logPath
      if (!upload.logPath) {
        return badRequest(new Error("No log file available for this upload"));
      }

      // Constrói o caminho completo do arquivo
      const logFilePath = path.resolve(upload.logPath);

      // Verifica se o arquivo existe
      if (!fs.existsSync(logFilePath)) {
        return notFound(new Error(`Log file not found: ${logFilePath}`));
      }

      // Retorna o arquivo para download
      return download(logFilePath);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
