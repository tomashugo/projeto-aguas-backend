import { type CreateTeam } from "../../../domain/usecases/create-team";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateTeamController implements Controller {
  constructor(private readonly createTeam: CreateTeam) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        identifier,
        carPlate = null,
        skillId = null,
        contractId,
      } = httpRequest.body;
      if (!identifier || !contractId) {
        return badRequest(new Error("identifier and contractId are required"));
      }
      const team = await this.createTeam.create({
        identifier,
        carPlate,
        skillId,
        contractId,
      });
      return ok(team);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Invalid skillId" ||
          error.message === "Skill does not belong to the provided contract" ||
          error.message === "Team identifier already in use for this contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
