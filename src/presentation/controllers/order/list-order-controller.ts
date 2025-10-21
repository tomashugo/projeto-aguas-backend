import { type ListOrder } from "../../../domain/usecases/list-order";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListOrderController implements Controller {
  constructor(private readonly listOrder: ListOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { skip, filterContractId } = httpRequest.params;
      let orders;

      if (skip === undefined) {
        orders = await this.listOrder.list(filterContractId);
      } else {
        orders = await this.listOrder.listWithSkip(parseInt(skip), filterContractId);
      }

      return ok({ orders });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
