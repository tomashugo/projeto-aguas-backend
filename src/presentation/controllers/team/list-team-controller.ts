import { type ListTeam } from "../../../domain/usecases/list-team";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListTeamController implements Controller {
  constructor(private readonly listTeam: ListTeam) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const teams = await this.listTeam.list();
      return ok({ teams });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
