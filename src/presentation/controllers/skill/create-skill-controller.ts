import { type CreateSkill } from "../../../domain/usecases/create-skill";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateSkillController implements Controller {
  constructor(private readonly createSkill: CreateSkill) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, contractId, monthlyCost } = httpRequest.body;
      if (!name || !contractId) {
        return badRequest(new Error("name and contractId are required"));
      }
      const skill = await this.createSkill.create({
        name,
        contractId,
        monthlyCost: monthlyCost ?? null,
      });
      return ok(skill);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "Skill name already in use for this contract"
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
