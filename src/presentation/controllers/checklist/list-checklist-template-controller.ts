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
      const { userContractId } = httpRequest.params;
      const { triggerMoment } = httpRequest.body || {};

      const checklistTemplates = await this.listChecklistTemplate.list({
        contractId: userContractId,
        triggerMoment,
      });

      return ok({ checklistTemplates });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

