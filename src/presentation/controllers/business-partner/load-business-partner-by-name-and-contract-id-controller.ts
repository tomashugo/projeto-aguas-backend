import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadBusinessPartnerByNameAndContractId } from "../../../domain/usecases/load-business-partner-by-name-and-contract-id";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadBusinessPartnerByNameAndContractIdController
  implements Controller
{
  constructor(
    private readonly loadBusinessPartnerByNameAndContractId: LoadBusinessPartnerByNameAndContractId
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, contractId } = httpRequest.body;

      if (!name || !contractId) {
        return badRequest(new Error("Name and contractId are required"));
      }

      const businessPartner =
        await this.loadBusinessPartnerByNameAndContractId.load(
          name,
          contractId
        );

      if (!businessPartner) {
        return notFound(new Error("Business partner not found"));
      }

      return ok({ businessPartner });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
