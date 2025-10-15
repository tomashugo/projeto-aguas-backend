import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditServiceType } from "../../../domain/usecases/edit-service-type";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditServiceTypeController implements Controller {
  constructor(private readonly editServiceType: EditServiceType) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const serviceTypeData = httpRequest.body;
      if (!serviceTypeData || !serviceTypeData.id) {
        return badRequest(new Error("ServiceType ID is required"));
      }
      const serviceType = await this.editServiceType.edit(serviceTypeData);
      return ok({ serviceType });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "ServiceType ID is required" ||
          error.message === "Contract not found" ||
          error.message === "Skill not found" ||
          error.message === "Skill does not belong to the provided contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
