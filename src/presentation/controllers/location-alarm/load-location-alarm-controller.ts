import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadLocationAlarm } from "../../../domain/usecases/load-location-alarm";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadLocationAlarmController implements Controller {
  constructor(private readonly loadLocationAlarm: LoadLocationAlarm) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("LocationAlarm ID is required"));
      }
      const locationAlarm = await this.loadLocationAlarm.load(id);
      if (!locationAlarm) {
        return notFound(new Error("Alarme não encontrado"));
      }
      return ok(locationAlarm);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

