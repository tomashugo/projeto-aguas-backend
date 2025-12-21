import { type CreateServiceType } from "../../../domain/usecases/create-service-type";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateServiceTypeController implements Controller {
  constructor(private readonly createServiceType: CreateServiceType) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        name,
        estimatedTimeMin = null,
        estimatedCost = null,
        estimatedMaterial = null,
        estimatedReturnSuccess = null,
        estimatedReturnFailure = null,
        priority = 0,
        contractId,
        skillId = null,
      } = httpRequest.body;
      if (!name || !contractId) {
        return badRequest(new Error("name and contractId are required"));
      }
      const serviceType = await this.createServiceType.create({
        name,
        estimatedTimeMin,
        estimatedCost,
        estimatedMaterial,
        estimatedReturnSuccess,
        estimatedReturnFailure,
        priority,
        contractId,
        skillId,
      });
      return ok(serviceType);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Invalid skillId" ||
          error.message === "Skill does not belong to the provided contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
