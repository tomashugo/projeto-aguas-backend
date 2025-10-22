import { type CreateConsumerUnit } from "../../../domain/usecases/create-consumer-unit";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateConsumerUnitController implements Controller {
  constructor(private readonly createConsumerUnit: CreateConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        installation,
        address = null,
        cep = null,
        latitude = null,
        longitude = null,
        meter = null,
        contractId,
        partnerId = null,
      } = httpRequest.body;
      const { filterContractId } = httpRequest.params;

      if (!installation || !contractId) {
        return badRequest(
          new Error("installation and contractId are required")
        );
      }

      // Validação de segurança: usuário só pode criar consumer units no seu próprio contrato
      if (filterContractId && contractId !== filterContractId) {
        return badRequest(
          new Error("You can only create consumer units for your own contract")
        );
      }

      const consumerUnit = await this.createConsumerUnit.create({
        installation,
        address,
        cep,
        latitude,
        longitude,
        meter,
        contractId,
        partnerId,
      });
      return ok(consumerUnit);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Invalid partnerId" ||
          error.message === "Installation already exists for this contract" ||
          error.message ===
            "You can only create consumer units for your own contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
