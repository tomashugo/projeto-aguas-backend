import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type UpdateLocationAlarmReadStatus } from "../../../domain/usecases/update-location-alarm-read-status";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class UpdateLocationAlarmReadStatusController implements Controller {
  constructor(
    private readonly updateLocationAlarmReadStatus: UpdateLocationAlarmReadStatus
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("LocationAlarm ID is required"));
      }

      const { isRead } = httpRequest.body;
      if (typeof isRead !== "boolean") {
        return badRequest(new Error("isRead deve ser um boolean"));
      }

      const locationAlarm = await this.updateLocationAlarmReadStatus.updateReadStatus(
        id,
        isRead
      );
      if (!locationAlarm) {
        return notFound(new Error("Alarme não encontrado"));
      }
      return ok(locationAlarm);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

