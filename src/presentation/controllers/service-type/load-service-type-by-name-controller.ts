import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadServiceTypeByName } from "../../../domain/usecases/load-service-type-by-name";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadServiceTypeByNameController implements Controller {
  constructor(private readonly loadServiceTypeByName: LoadServiceTypeByName) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, contractId } = httpRequest.body;
      if (!name) {
        return badRequest(new Error("ServiceType name is required"));
      }
      if (!contractId) {
        return badRequest(new Error("ContractId is required"));
      }
      const serviceType =
        await this.loadServiceTypeByName.loadByNameAndContractId(
          name,
          contractId
        );
      if (!serviceType) {
        return notFound(new Error("ServiceType not found"));
      }
      return ok({ serviceType });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
