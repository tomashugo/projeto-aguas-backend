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

      if (!accountId) {
        return badRequest(new Error("accountId is required (should come from authentication token)"));
      }

      if (!userContractId) {
        return badRequest(new Error("contractId is required (should come from authentication token)"));
      }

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
    } catch (error: any) {
      // Erros de validação conhecidos
      if (
        error instanceof Error &&
        (error.message === "accountId is required (should come from authentication token)" ||
          error.message === "contractId is required (should come from authentication token)" ||
          error.message === "accountId is required" ||
          error.message === "Checklist template not found" ||
          error.message === "Invalid accountId" ||
          error.message === "SHIFT_START checklists must be linked to a serviceBasketId" ||
          error.message === "Invalid serviceBasketId or serviceBasket does not belong to contract" ||
          error.message.includes("checklists must be linked to an orderId") ||
          error.message === "Invalid orderId or order does not belong to contract" ||
          error.message === "Missing required field responses" ||
          error.message === "Invalid field response: field does not belong to this template" ||
          error.message === "Checklist response already exists or violates unique constraint" ||
          error.message === "Foreign key constraint violation - invalid reference ID")
      ) {
        return badRequest(error);
      }
      
      // Tratar erros do Prisma
      if (error?.code === "P2002") {
        return badRequest(new Error("Checklist response already exists or violates unique constraint"));
      }
      if (error?.code === "P2003") {
        return badRequest(new Error("Invalid reference ID - one of the provided IDs does not exist"));
      }
      
      // Log detalhado apenas em caso de erro inesperado
      console.error("Unexpected error creating checklist response:", error);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
      }

      return serverError(error as Error);
    }
  }
}

