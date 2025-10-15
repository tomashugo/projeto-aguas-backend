import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditOrder } from "../../../domain/usecases/edit-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditOrderController implements Controller {
  constructor(private readonly editOrder: EditOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const orderData = httpRequest.body;
      if (!orderData || !orderData.id) {
        return badRequest(new Error("Order ID is required"));
      }
      const order = await this.editOrder.edit(orderData);
      return ok({ order });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Order ID is required" ||
          error.message === "Contract not found" ||
          error.message === "ConsumerUnit not found" ||
          error.message === "ServiceType not found" ||
          error.message === "Status not found" ||
          error.message ===
            "ConsumerUnit does not belong to the provided contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
