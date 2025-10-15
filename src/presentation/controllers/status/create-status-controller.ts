import { type CreateStatus } from "../../../domain/usecases/create-status";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateStatusController implements Controller {
  constructor(private readonly createStatus: CreateStatus) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, contractId } = httpRequest.body;
      if (!name || !contractId) {
        return badRequest(new Error("name and contractId are required"));
      }
      const status = await this.createStatus.create({ name, contractId });
      return ok(status);
    } catch (error) {
      if (error instanceof Error && error.message === "Invalid contractId") {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
