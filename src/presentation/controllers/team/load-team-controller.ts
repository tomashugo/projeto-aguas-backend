import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadTeam } from "../../../domain/usecases/load-team";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadTeamController implements Controller {
  constructor(private readonly loadTeam: LoadTeam) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("Team ID is required"));
      }
      const team = await this.loadTeam.load(id);
      if (!team) {
        return notFound(new Error("Team not found"));
      }
      return ok({ team });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
