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
        workDone = null,
        materials = null,
        timeSpent = null,
        contractId,
        consumerUnitId = null,
        serviceTypeId = null,
        statusId = null,
      } = httpRequest.body;
      const { filterContractId } = httpRequest.params;

      if (!number || !contractId) {
        return badRequest(new Error("number and contractId are required"));
      }

      // Validação de segurança: usuário só pode criar orders no seu próprio contrato
      if (filterContractId && contractId !== filterContractId) {
        return badRequest(
          new Error("You can only create orders for your own contract")
        );
      }

      const order = await this.createOrder.create({
        number,
        origin,
        note,
        attachments,
        closedAt,
        workDone,
        materials,
        timeSpent,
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
            "ConsumerUnit does not belong to the provided contract" ||
          error.message === "You can only create orders for your own contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
