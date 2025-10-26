import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import { RouteMultiSkill } from "../../../domain/usecases/route-multi-skill";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class RouteMultiSkillController implements Controller {
  constructor(private readonly routeMultiSkill: RouteMultiSkill) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      // Use targetContractId from URL, or filterContractId from auth if available
      const contractId =
        httpRequest.params.targetContractId ||
        httpRequest.params.filterContractId;

      if (!contractId) {
        return badRequest(new Error("contractId is required"));
      }

      const result = await this.routeMultiSkill.route({
        contractId,
      });

      return ok(result);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
