import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditUpload } from "../../../domain/usecases/edit-upload";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditUploadController implements Controller {
  constructor(private readonly editUpload: EditUpload) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    console.log(httpRequest.body);
    try {
      const uploadData = httpRequest.body;
      if (!uploadData || !uploadData.id) {
        return badRequest(new Error("Upload ID is required"));
      }
      const upload = await this.editUpload.edit(uploadData);
      return ok({ upload });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Upload ID is required" ||
          error.message === "Upload not found")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
