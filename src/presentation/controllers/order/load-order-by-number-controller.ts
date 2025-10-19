import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadOrderByNumber } from "../../../domain/usecases/load-order-by-number";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadOrderByNumberController implements Controller {
  constructor(private readonly loadOrderByNumber: LoadOrderByNumber) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { number, contractId } = httpRequest.params;
      if (!number) {
        return badRequest(new Error("Order number is required"));
      }
      if (!contractId) {
        return badRequest(new Error("ContractId is required"));
      }
      const order = await this.loadOrderByNumber.loadByNumberAndContractId(number, contractId);
      if (!order) {
        return notFound(new Error("Order not found"));
      }
      return ok({ order });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
