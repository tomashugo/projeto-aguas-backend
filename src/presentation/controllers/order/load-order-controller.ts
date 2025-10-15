import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadOrder } from "../../../domain/usecases/load-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadOrderController implements Controller {
  constructor(private readonly loadOrder: LoadOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("Order ID is required"));
      }
      const order = await this.loadOrder.load(id);
      if (!order) {
        return notFound(new Error("Order not found"));
      }
      return ok({ order });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
