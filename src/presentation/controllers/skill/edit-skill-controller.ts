import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditSkill } from "../../../domain/usecases/edit-skill";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditSkillController implements Controller {
  constructor(private readonly editSkill: EditSkill) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const skillData = httpRequest.body;
      if (!skillData || !skillData.id) {
        return badRequest(new Error("Skill ID is required"));
      }
      const skill = await this.editSkill.edit(skillData);
      return ok({ skill });
    } catch (error) {
      console.error("Erro no EditSkillController:", error);
      if (
        error instanceof Error &&
        (error.message === "Skill ID is required" ||
          error.message === "Skill name already in use for this contract" ||
          error.message === "Skill not found" ||
          error.message === "Contract not found" ||
          error.message.includes("Erro ao atualizar skill"))
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
