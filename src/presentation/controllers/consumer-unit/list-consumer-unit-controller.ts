import { type ListConsumerUnit } from "../../../domain/usecases/list-consumer-unit";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListConsumerUnitController implements Controller {
  constructor(private readonly listConsumerUnit: ListConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const consumerUnits = await this.listConsumerUnit.list();
      return ok({ consumerUnits });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
