import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListOrder } from "../../../domain/usecases/list-order";

export class CountOrderController implements Controller {
  constructor(private readonly listOrder: ListOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const total = await this.listOrder.count();
      return ok({ total });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

