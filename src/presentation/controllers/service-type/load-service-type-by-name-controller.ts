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
      const { name } = httpRequest.body;
      if (!name) {
        return badRequest(new Error("ServiceType name is required"));
      }
      const serviceType = await this.loadServiceTypeByName.loadByName(name);
      if (!serviceType) {
        return notFound(new Error("ServiceType not found"));
      }
      return ok({ serviceType });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
