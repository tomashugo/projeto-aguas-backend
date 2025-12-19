import { type CreateLocationAlarm } from "../../../domain/usecases/create-location-alarm";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateLocationAlarmController implements Controller {
  constructor(private readonly createLocationAlarm: CreateLocationAlarm) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        accountId,
        operatorName,
        basketIds,
        teamNames,
        type,
        message,
        startedAt,
        endedAt,
        isRead,
        minutesSinceLastUpdate,
        minDistanceFromRoutesKm,
        contractId,
      } = httpRequest.body;

      if (!accountId) {
        return badRequest(new Error("accountId é obrigatório"));
      }

      if (!operatorName) {
        return badRequest(new Error("operatorName é obrigatório"));
      }

      if (!type) {
        return badRequest(new Error("type é obrigatório"));
      }

      const validTypes = ["no_location", "outdated_location", "off_route"];
      if (!validTypes.includes(type)) {
        return badRequest(
          new Error(`type deve ser um dos valores: ${validTypes.join(", ")}`)
        );
      }

      if (!message) {
        return badRequest(new Error("message é obrigatório"));
      }

      if (!startedAt) {
        return badRequest(new Error("startedAt é obrigatório"));
      }

      const locationAlarm = await this.createLocationAlarm.create({
        accountId,
        operatorName,
        basketIds: basketIds ?? [],
        teamNames: teamNames ?? [],
        type,
        message,
        startedAt: new Date(startedAt),
        endedAt: endedAt ? new Date(endedAt) : null,
        isRead: isRead ?? false,
        minutesSinceLastUpdate,
        minDistanceFromRoutesKm,
        contractId,
      });

      return ok(locationAlarm);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.includes("é obrigatório") ||
          error.message.includes("deve ser") ||
          error.message.includes("não é permitido"))
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

