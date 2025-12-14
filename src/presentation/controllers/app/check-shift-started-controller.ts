import { type CheckShiftStarted } from "../../../domain/usecases/check-shift-started";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CheckShiftStartedController implements Controller {
  constructor(private readonly checkShiftStarted: CheckShiftStarted) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountId, date } = httpRequest.params;

      if (!accountId) {
        return badRequest(new Error("accountId is required"));
      }

      if (!date) {
        return badRequest(new Error("date is required"));
      }

      // Parse date string to Date object
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return badRequest(new Error("Invalid date format"));
      }

      // Normalize to start of day (00:00:00.000) for comparison
      parsedDate.setUTCHours(0, 0, 0, 0);

      const result = await this.checkShiftStarted.check(accountId, parsedDate);

      return ok(result);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
