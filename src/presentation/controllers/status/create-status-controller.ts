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
      const { name } = httpRequest.body;
      if (!name) {
        return badRequest(new Error("name is required"));
      }
      const status = await this.createStatus.create({ name });
      return ok(status);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
