import { notFound, ok, serverError } from "../../helpers/http/http-helper";
import { type LoadUploadById } from "../../../domain/usecases/load-upload-by-id";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadUploadByIdController implements Controller {
  constructor(private readonly loadUploadById: LoadUploadById) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;

      const upload = await this.loadUploadById.loadById(id);

      if (!upload) {
        return notFound(new Error('Upload not found'));
      }

      return ok(upload);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
