import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditTeam } from "../../../domain/usecases/edit-team";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditTeamController implements Controller {
  constructor(private readonly editTeam: EditTeam) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const teamData = httpRequest.body;
      if (!teamData || !teamData.id) {
        return badRequest(new Error("Team ID is required"));
      }
      const team = await this.editTeam.edit(teamData);
      return ok({ team });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Team ID is required" ||
          error.message === "Contract not found" ||
          error.message === "Skill not found" ||
          error.message === "Skill does not belong to the provided contract" ||
          error.message === "Team identifier already in use for this contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
