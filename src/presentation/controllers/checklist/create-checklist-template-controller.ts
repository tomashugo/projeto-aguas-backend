import { type CreateChecklistTemplate } from "../../../domain/usecases/create-checklist-template";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateChecklistTemplateController implements Controller {
  constructor(private readonly createChecklistTemplate: CreateChecklistTemplate) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, triggerMoment, isRequired, fields } = httpRequest.body;
      const { userContractId } = httpRequest.params;

      if (!name) {
        return badRequest(new Error("name is required"));
      }

      if (!triggerMoment) {
        return badRequest(new Error("triggerMoment is required"));
      }

      if (!userContractId) {
        return badRequest(new Error("contractId is required"));
      }

      if (!fields || !Array.isArray(fields) || fields.length === 0) {
        return badRequest(new Error("fields is required and must be a non-empty array"));
      }

      // Validar campos
      for (const field of fields) {
        if (!field.label) {
          return badRequest(new Error("field label is required"));
        }
        if (!field.fieldType) {
          return badRequest(new Error("field fieldType is required"));
        }
        if (field.fieldType === "LIST" && (!field.options || field.options.length === 0)) {
          return badRequest(new Error("LIST fields must have options"));
        }
      }

      const checklistTemplate = await this.createChecklistTemplate.create({
        name,
        triggerMoment,
        isRequired: isRequired ?? false,
        contractId: userContractId,
        fields,
      });

      return ok(checklistTemplate);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Invalid triggerMoment")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}



