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
      const { number, targetContractId } = httpRequest.params;
      if (!number) {
        return badRequest(new Error("Order number is required"));
      }
      if (!targetContractId) {
        return badRequest(new Error("targetContractId is required"));
      }
      const order = await this.loadOrderByNumber.loadByNumberAndContractId(
        number,
        targetContractId
      );
      if (!order) {
        return notFound(new Error("Order not found"));
      }
      return ok({ order });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
