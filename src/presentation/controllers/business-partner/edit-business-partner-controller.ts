import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditBusinessPartner } from "../../../domain/usecases/edit-business-partner";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditBusinessPartnerController implements Controller {
  constructor(private readonly editBusinessPartner: EditBusinessPartner) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const businessPartnerData = httpRequest.body;
      const { filterContractId } = httpRequest.params;

      if (!businessPartnerData || !businessPartnerData.id) {
        return badRequest(new Error("Business Partner ID is required"));
      }

      // Validação de segurança: usuário só pode editar business partners no seu próprio contrato
      if (
        filterContractId &&
        businessPartnerData.contractId !== filterContractId
      ) {
        return badRequest(
          new Error("You can only edit business partners for your own contract")
        );
      }

      const businessPartner = await this.editBusinessPartner.edit(
        businessPartnerData
      );
      return ok({ businessPartner });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Business Partner ID is required" ||
          error.message === "Contract not found" ||
          error.message ===
            "You can only edit business partners for your own contract")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}
