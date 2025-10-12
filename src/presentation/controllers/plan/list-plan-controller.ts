import { ListPlan } from "../../../domain/usecases/list-plan";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListPlanController implements Controller {
  constructor(private readonly listPlan: ListPlan) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const plans = await this.listPlan.list();
      return ok({ plans });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
