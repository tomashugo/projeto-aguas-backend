import { ok, serverError } from "../../helpers/http/http-helper";
import { notFound } from "../../helpers/http/http-helper";
import { type LoadPlan } from "../../../domain/usecases/load-plan";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadPlanController implements Controller {
  constructor(private readonly loadPlan: LoadPlan) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return notFound(new Error("Plan ID is required"));
      }
      const plan = await this.loadPlan.load(id);
      if (!plan) {
        return notFound(new Error("Plan not found"));
      }
      return ok({ plan });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
