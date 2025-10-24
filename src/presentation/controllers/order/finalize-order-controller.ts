import {
  ok,
  serverError,
  badRequest,
  notFound,
  forbidden,
} from "../../helpers/http/http-helper";
import { type FinalizeOrder } from "../../../domain/usecases/finalize-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class FinalizeOrderController implements Controller {
  constructor(private readonly finalizeOrder: FinalizeOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const orderData = httpRequest.body;
      const userContractId = httpRequest.params.contractId;

      console.log("Finalize Order Request:", { orderData, userContractId });

      // Validate required fields
      if (!orderData || !orderData.id) {
        return badRequest(new Error("Order ID is required"));
      }

      if (!userContractId) {
        return badRequest(new Error("User contract ID not found"));
      }

      // Use the user's contractId from auth middleware
      // Convert closedAt from string to Date if provided
      const finalizeData = {
        id: orderData.id,
        contractId: userContractId,
        note: orderData.note || null,
        attachments: orderData.attachments || null,
        closedAt: orderData.closedAt ? new Date(orderData.closedAt) : null,
        workDone: orderData.workDone || null,
        materials: orderData.materials || null,
        timeSpent: orderData.timeSpent || null,
      };

      const finalizedOrder = await this.finalizeOrder.finalize(finalizeData);
      return ok({ order: finalizedOrder });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Order not found" ||
          error.message === "Finalizado status not found for this contract")
      ) {
        return notFound(error);
      }

      if (
        error instanceof Error &&
        (error.message === "Order is already finalized" ||
          error.message === "Order does not belong to the provided contract")
      ) {
        return badRequest(error);
      }

      return serverError(error as Error);
    }
  }
}
