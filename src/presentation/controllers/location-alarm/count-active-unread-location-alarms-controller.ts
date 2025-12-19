import { ok, serverError } from "../../helpers/http/http-helper";
import { type CountActiveUnreadLocationAlarms } from "../../../domain/usecases/count-active-unread-location-alarms";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CountActiveUnreadLocationAlarmsController implements Controller {
  constructor(
    private readonly countActiveUnreadLocationAlarms: CountActiveUnreadLocationAlarms
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { contractId } = httpRequest.params;
      const count = await this.countActiveUnreadLocationAlarms.count(
        contractId
      );
      return ok({ count });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

