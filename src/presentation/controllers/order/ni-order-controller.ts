import {
  ok,
  serverError,
  badRequest,
  notFound,
} from "../../helpers/http/http-helper";
import { type NiOrder } from "../../../domain/usecases/ni-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class NiOrderController implements Controller {
  constructor(private readonly niOrder: NiOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const orderData = httpRequest.body;
      const userContractId = httpRequest.params.userContractId;

      // Validate required fields
      if (!orderData || !orderData.id) {
        return badRequest(new Error("Order ID is required"));
      }

      if (!userContractId) {
        return badRequest(new Error("User contract ID not found"));
      }

      // Prepare niOrderData with id, contractId, and note
      const niOrderData = {
        id: orderData.id,
        contractId: userContractId,
        note: orderData.note || null,
      };

      const updatedOrder = await this.niOrder.finalize(niOrderData);
      return ok({ order: updatedOrder });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Order not found" ||
          error.message === "Não Inspecionado status not found")
      ) {
        return notFound(error);
      }

      if (
        error instanceof Error &&
        (error.message === "Order is already not inspected" ||
          error.message === "Order does not belong to the provided contract")
      ) {
        return badRequest(error);
      }

      return serverError(error as Error);
    }
  }
}
