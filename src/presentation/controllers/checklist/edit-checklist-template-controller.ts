import { type EditChecklistTemplate } from "../../../domain/usecases/edit-checklist-template";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditChecklistTemplateController implements Controller {
  constructor(private readonly editChecklistTemplate: EditChecklistTemplate) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, name, triggerMoment, isRequired, fields } = httpRequest.body;
      const { userContractId, root } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("id is required"));
      }

      if (!name) {
        return badRequest(new Error("name is required"));
      }

      if (!triggerMoment) {
        return badRequest(new Error("triggerMoment is required"));
      }

      if (!fields || !Array.isArray(fields)) {
        return badRequest(new Error("fields is required and must be an array"));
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

      // Root users: can edit any checklist template (no contractId filter)
      const checklistTemplate = await this.editChecklistTemplate.edit({
        id,
        name,
        triggerMoment,
        isRequired: isRequired ?? false,
        contractId: root === "true" ? undefined : userContractId,
        fields,
      });

      return ok(checklistTemplate);
    } catch (error) {
      console.error("Erro no EditChecklistTemplateController:", error);
      if (
        error instanceof Error &&
        (error.message === "Checklist template not found" ||
          error.message === "Invalid triggerMoment" ||
          error.message === "Missing required field responses" ||
          error.message === "Invalid field response: field does not belong to this template")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

