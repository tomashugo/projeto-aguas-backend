import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditConsumerUnit } from "../../../domain/usecases/edit-consumer-unit";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditConsumerUnitController implements Controller {
  constructor(private readonly editConsumerUnit: EditConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const consumerUnitData = httpRequest.body;
      const { filterContractId } = httpRequest.params;

      if (!consumerUnitData || !consumerUnitData.id) {
        return badRequest(new Error("ConsumerUnit ID is required"));
      }

      // Validação de segurança: usuário só pode editar consumer units no seu próprio contrato
      if (
        filterContractId &&
        consumerUnitData.contractId !== filterContractId
      ) {
        return badRequest(
          new Error("You can only edit consumer units for your own contract")
        );
      }

      const consumerUnit = await this.editConsumerUnit.edit(consumerUnitData);
      return ok({ consumerUnit });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "ConsumerUnit ID is required" ||
          error.message === "Contract not found" ||
          error.message === "Partner not found" ||
          error.message === "Installation already exists for this contract" ||
          error.message ===
            "You can only edit consumer units for your own contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
