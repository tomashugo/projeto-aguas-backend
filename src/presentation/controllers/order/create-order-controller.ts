import { type CreateOrder } from "../../../domain/usecases/create-order";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateOrderController implements Controller {
  constructor(private readonly createOrder: CreateOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        number,
        origin = null,
        note = null,
        attachments = [],
        closedAt = null,
        contractId,
        consumerUnitId = null,
        serviceTypeId = null,
        statusId = null,
      } = httpRequest.body;
      if (!number || !contractId) {
        return badRequest(new Error("number and contractId are required"));
      }
      const order = await this.createOrder.create({
        number,
        origin,
        note,
        attachments,
        closedAt,
        contractId,
        consumerUnitId,
        serviceTypeId,
        statusId,
      });
      return ok(order);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Invalid consumerUnitId" ||
          error.message === "Invalid serviceTypeId" ||
          error.message === "Invalid statusId" ||
          error.message ===
            "ConsumerUnit does not belong to the provided contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
