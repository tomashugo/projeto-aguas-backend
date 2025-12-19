import { type CreateChecklistResponse } from "../../../domain/usecases/create-checklist-response";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class AppCreateChecklistResponseController implements Controller {
  constructor(private readonly createChecklistResponse: CreateChecklistResponse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        checklistTemplateId,
        orderId,
        serviceBasketId,
        fieldResponses,
      } = httpRequest.body;
      const { accountId, userContractId } = httpRequest.params;

      if (!checklistTemplateId) {
        return badRequest(new Error("checklistTemplateId is required"));
      }

      if (!fieldResponses || !Array.isArray(fieldResponses)) {
        return badRequest(new Error("fieldResponses is required and must be an array"));
      }

      // Validar que cada resposta tem os campos necessários
      for (const response of fieldResponses) {
        if (!response.checklistTemplateFieldId) {
          return badRequest(new Error("checklistTemplateFieldId is required in field responses"));
        }
        if (response.value === undefined || response.value === null) {
          return badRequest(new Error("value is required in field responses"));
        }
      }

      const checklistResponse = await this.createChecklistResponse.create({
        checklistTemplateId,
        accountId,
        contractId: userContractId,
        orderId: orderId ?? null,
        serviceBasketId: serviceBasketId ?? null,
        fieldResponses: fieldResponses.map((r: any) => ({
          checklistTemplateFieldId: r.checklistTemplateFieldId,
          value: String(r.value),
        })),
      });

      return ok(checklistResponse);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Checklist template not found" ||
          error.message === "SHIFT_START checklists must be linked to a serviceBasketId" ||
          error.message.includes("checklists must be linked to an orderId") ||
          error.message === "Missing required field responses" ||
          error.message === "Invalid field response: field does not belong to this template")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

