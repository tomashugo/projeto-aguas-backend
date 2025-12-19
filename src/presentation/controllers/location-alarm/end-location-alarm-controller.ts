import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type EndLocationAlarm } from "../../../domain/usecases/end-location-alarm";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EndLocationAlarmController implements Controller {
  constructor(private readonly endLocationAlarm: EndLocationAlarm) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("LocationAlarm ID is required"));
      }

      const { endedAt } = httpRequest.body;
      const endDate = endedAt ? new Date(endedAt) : undefined;

      const locationAlarm = await this.endLocationAlarm.end(id, endDate);
      if (!locationAlarm) {
        return notFound(new Error("Alarme não encontrado"));
      }
      return ok(locationAlarm);
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("deve ser posterior")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

