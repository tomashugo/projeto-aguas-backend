import {
  type ListChecklistResponse,
  type ListChecklistResponseFilters,
} from "../../../domain/usecases/list-checklist-response";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListChecklistResponseController implements Controller {
  constructor(private readonly listChecklistResponse: ListChecklistResponse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { userContractId, root } = httpRequest.params;
      const {
        checklistTemplateId,
        accountId,
        orderId,
        serviceBasketId,
        startDate,
        endDate,
      } = httpRequest.body || {};

      // Root users: can access all checklist responses (no contractId filter)
      const filters: ListChecklistResponseFilters = {
        contractId: root === "true" ? undefined : userContractId,
      };

      if (checklistTemplateId) filters.checklistTemplateId = checklistTemplateId;
      if (accountId) filters.accountId = accountId;
      if (orderId) filters.orderId = orderId;
      if (serviceBasketId) filters.serviceBasketId = serviceBasketId;
      if (startDate) filters.startDate = new Date(startDate);
      if (endDate) filters.endDate = new Date(endDate);

      const checklistResponses = await this.listChecklistResponse.list(filters);

      return ok({ checklistResponses });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

