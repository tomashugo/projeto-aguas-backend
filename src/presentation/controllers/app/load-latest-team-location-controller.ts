import { type LoadLatestTeamLocation } from "../../../domain/usecases/load-latest-team-location";
import { notFound, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadLatestTeamLocationController implements Controller {
  constructor(
    private readonly loadLatestTeamLocation: LoadLatestTeamLocation
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountId } = httpRequest.params;

      const teamLocation = await this.loadLatestTeamLocation.loadLatest(
        accountId
      );

      if (!teamLocation) {
        return notFound(new Error("No team location found"));
      }

      return ok(teamLocation);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}















