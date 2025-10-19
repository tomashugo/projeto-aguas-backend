import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadConsumerUnitByInstallationAndContractId } from "../../../domain/usecases/load-consumer-unit-by-installation-and-contract-id";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadConsumerUnitByInstallationAndContractIdController
  implements Controller
{
  constructor(
    private readonly loadConsumerUnitByInstallationAndContractId: LoadConsumerUnitByInstallationAndContractId
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { installation, contractId } = httpRequest.body;

      if (!installation || !contractId) {
        return badRequest(
          new Error("Installation and contractId are required")
        );
      }

      const consumerUnit =
        await this.loadConsumerUnitByInstallationAndContractId.load(
          installation,
          contractId
        );

      if (!consumerUnit) {
        return notFound(new Error("Consumer unit not found"));
      }

      return ok({ consumerUnit });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
