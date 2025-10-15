import { type ListStatus } from "../../../domain/usecases/list-status";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListStatusController implements Controller {
  constructor(private readonly listStatus: ListStatus) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const statuses = await this.listStatus.list();
      return ok({ statuses });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
