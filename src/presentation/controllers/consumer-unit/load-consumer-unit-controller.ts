import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadConsumerUnit } from "../../../domain/usecases/load-consumer-unit";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadConsumerUnitController implements Controller {
  constructor(private readonly loadConsumerUnit: LoadConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("ConsumerUnit ID is required"));
      }
      const consumerUnit = await this.loadConsumerUnit.load(id);
      if (!consumerUnit) {
        return notFound(new Error("ConsumerUnit not found"));
      }
      return ok({ consumerUnit });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
