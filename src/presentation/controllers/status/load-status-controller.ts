import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadStatus } from "../../../domain/usecases/load-status";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadStatusController implements Controller {
  constructor(private readonly loadStatus: LoadStatus) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("Status ID is required"));
      }
      const status = await this.loadStatus.load(id);
      if (!status) {
        return notFound(new Error("Status not found"));
      }
      return ok({ status });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
