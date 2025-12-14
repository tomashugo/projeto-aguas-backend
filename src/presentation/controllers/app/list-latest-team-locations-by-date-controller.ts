import { type ListLatestTeamLocationsByDate } from "../../../domain/usecases/list-latest-team-locations-by-date";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListLatestTeamLocationsByDateController
  implements Controller
{
  constructor(
    private readonly listLatestTeamLocationsByDate: ListLatestTeamLocationsByDate
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { date } = httpRequest.params;

      if (!date) {
        return badRequest(new Error("Date parameter is required"));
      }

      if (typeof date !== "string") {
        return badRequest(new Error("Date must be a string"));
      }

      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return badRequest(
          new Error("Invalid date format. Expected YYYY-MM-DD")
        );
      }

      const teamLocations =
        await this.listLatestTeamLocationsByDate.listLatestByDate(date);

      return ok({ teamLocations });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

