import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadServiceType } from "../../../domain/usecases/load-service-type";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadServiceTypeController implements Controller {
  constructor(private readonly loadServiceType: LoadServiceType) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("ServiceType ID is required"));
      }
      const serviceType = await this.loadServiceType.load(id);
      if (!serviceType) {
        return notFound(new Error("ServiceType not found"));
      }
      return ok({ serviceType });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
