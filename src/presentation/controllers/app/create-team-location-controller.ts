import { type CreateTeamLocation } from "../../../domain/usecases/create-team-location";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateTeamLocationController implements Controller {
  constructor(
    private readonly createTeamLocation: CreateTeamLocation
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountId } = httpRequest.params;
      const { latitude, longitude, timestamp } = httpRequest.body;

      if (!latitude || !longitude || !timestamp) {
        return badRequest(
          new Error("latitude, longitude and timestamp are required")
        );
      }

      // Parse timestamp if it's a string
      let parsedTimestamp: Date;
      if (typeof timestamp === "string") {
        parsedTimestamp = new Date(timestamp);
        if (isNaN(parsedTimestamp.getTime())) {
          return badRequest(new Error("Invalid timestamp format"));
        }
      } else if (timestamp instanceof Date) {
        parsedTimestamp = timestamp;
      } else {
        return badRequest(new Error("Invalid timestamp format"));
      }

      const teamLocation = await this.createTeamLocation.create({
        accountId,
        latitude: Number(latitude),
        longitude: Number(longitude),
        timestamp: parsedTimestamp,
      });

      return ok(teamLocation);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid accountId" ||
          error.message === "Latitude must be between -90 and 90" ||
          error.message === "Longitude must be between -180 and 180")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}















