import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditPlan } from "../../../domain/usecases/edit-plan";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditPlanController implements Controller {
  constructor(private readonly editPlan: EditPlan) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const planData = httpRequest.body;
      if (!planData || !planData.id) {
        return badRequest(new Error("Plan ID is required"));
      }
      const plan = await this.editPlan.edit(planData);
      return ok({ plan });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Plan ID is required" ||
          error.message === "Plan name already in use")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}
