import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListConsumerUnit } from "../../../domain/usecases/list-consumer-unit";

export class CountConsumerUnitController implements Controller {
  constructor(private readonly listConsumerUnit: ListConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const total = await this.listConsumerUnit.count(filterContractId);
      return ok({ total });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
