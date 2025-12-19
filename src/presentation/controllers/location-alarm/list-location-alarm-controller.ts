import { type ListLocationAlarm } from "../../../domain/usecases/list-location-alarm";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListLocationAlarmController implements Controller {
  constructor(private readonly listLocationAlarm: ListLocationAlarm) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        contractId,
        accountId,
        type,
        active,
        isRead,
        startDate,
        endDate,
        page,
        limit,
      } = httpRequest.params;

      const filters: any = {};

      if (contractId) {
        filters.contractId = contractId;
      }

      // Only add accountId if it was explicitly provided in query string
      // The adapter now excludes middleware accountId if not in query string
      if (accountId) {
        filters.accountId = accountId;
      }

      if (type) {
        const validTypes = ["no_location", "outdated_location", "off_route"];
        if (validTypes.includes(type)) {
          filters.type = type;
        }
      }

      if (active !== undefined) {
        filters.active = active === "true" || active === true;
      }

      if (isRead !== undefined) {
        filters.isRead = isRead === "true" || isRead === true;
      }

      if (startDate) {
        filters.startDate = new Date(startDate);
      }

      if (endDate) {
        filters.endDate = new Date(endDate);
      }

      if (page) {
        filters.page = parseInt(page as string, 10);
      }

      if (limit) {
        filters.limit = parseInt(limit as string, 10);
      }

      const result = await this.listLocationAlarm.list(filters);
      return ok(result);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

