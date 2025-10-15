import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadSkill } from "../../../domain/usecases/load-skill";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadSkillController implements Controller {
  constructor(private readonly loadSkill: LoadSkill) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("Skill ID is required"));
      }
      const skill = await this.loadSkill.load(id);
      if (!skill) {
        return notFound(new Error("Skill not found"));
      }
      return ok({ skill });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
