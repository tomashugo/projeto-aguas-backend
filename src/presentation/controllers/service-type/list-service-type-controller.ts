import { type ListServiceType } from "../../../domain/usecases/list-service-type";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListServiceTypeController implements Controller {
  constructor(private readonly listServiceType: ListServiceType) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const serviceTypes = await this.listServiceType.list(filterContractId);
      return ok({ serviceTypes });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
