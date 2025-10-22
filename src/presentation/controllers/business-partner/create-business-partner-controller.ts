import { CreateBusinessPartner } from "../../../domain/usecases/create-business-partner";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";

export class CreateBusinessPartnerController implements Controller {
  constructor(private readonly createBusinessPartner: CreateBusinessPartner) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const businessPartnerData = httpRequest.body;
      const { filterContractId } = httpRequest.params;

      if (!businessPartnerData) {
        return badRequest(new Error("No business partner data"));
      }

      // Validação de segurança: usuário só pode criar business partners no seu próprio contrato
      if (
        filterContractId &&
        businessPartnerData.contractId !== filterContractId
      ) {
        return badRequest(
          new Error(
            "You can only create business partners for your own contract"
          )
        );
      }

      const businessPartner = await this.createBusinessPartner.create(
        businessPartnerData
      );
      return ok({ businessPartner });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid business partner data" ||
          error.message === "Invalid contractId" ||
          error.message ===
            "You can only create business partners for your own contract")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}
