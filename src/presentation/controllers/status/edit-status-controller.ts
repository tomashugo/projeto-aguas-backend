import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditStatus } from "../../../domain/usecases/edit-status";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditStatusController implements Controller {
  constructor(private readonly editStatus: EditStatus) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const statusData = httpRequest.body;
      if (!statusData || !statusData.id) {
        return badRequest(new Error("Status ID is required"));
      }
      const status = await this.editStatus.edit(statusData);
      return ok({ status });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Status ID is required" ||
          error.message === "Contract not found")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
