import { type ListTeamLocations } from "../../../domain/usecases/list-team-locations";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListTeamLocationsController implements Controller {
  constructor(private readonly listTeamLocations: ListTeamLocations) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountId } = httpRequest.params;
      const { startDate, endDate, limit } = httpRequest.params;

      // Parse dates if provided
      let parsedStartDate: Date | undefined;
      let parsedEndDate: Date | undefined;

      if (startDate) {
        if (typeof startDate === "string") {
          parsedStartDate = new Date(startDate);
          if (isNaN(parsedStartDate.getTime())) {
            return badRequest(new Error("Invalid startDate format"));
          }
        } else {
          return badRequest(new Error("Invalid startDate format"));
        }
      }

      if (endDate) {
        if (typeof endDate === "string") {
          parsedEndDate = new Date(endDate);
          if (isNaN(parsedEndDate.getTime())) {
            return badRequest(new Error("Invalid endDate format"));
          }
        } else {
          return badRequest(new Error("Invalid endDate format"));
        }
      }

      const parsedLimit = limit ? Number(limit) : undefined;
      if (limit && (isNaN(parsedLimit) || parsedLimit < 1)) {
        return badRequest(new Error("Invalid limit value"));
      }

      const teamLocations = await this.listTeamLocations.list({
        accountId,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        limit: parsedLimit,
      });

      return ok({ teamLocations });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}


