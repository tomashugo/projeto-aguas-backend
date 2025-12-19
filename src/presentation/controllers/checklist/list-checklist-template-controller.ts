import { type ListChecklistTemplate } from "../../../domain/usecases/list-checklist-template";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListChecklistTemplateController implements Controller {
  constructor(private readonly listChecklistTemplate: ListChecklistTemplate) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { userContractId, root, triggerMoment } = httpRequest.params;

      // Root users: can access all checklist templates (no contractId filter)
      const checklistTemplates = await this.listChecklistTemplate.list({
        contractId: root === "true" ? undefined : userContractId,
        triggerMoment, // undefined é válido, retorna todos os templates
      });

      return ok({ checklistTemplates });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

