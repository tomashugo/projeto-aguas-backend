import { type ListSkill } from "../../../domain/usecases/list-skill";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListSkillController implements Controller {
  constructor(private readonly listSkill: ListSkill) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const skills = await this.listSkill.list(filterContractId);
      return ok({ skills });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
