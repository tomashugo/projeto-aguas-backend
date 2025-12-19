import { type LoadChecklistTemplate } from "../../../domain/usecases/load-checklist-template";
import { badRequest, notFound, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadChecklistTemplateController implements Controller {
  constructor(private readonly loadChecklistTemplate: LoadChecklistTemplate) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, userContractId } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("id is required"));
      }

      const checklistTemplate = await this.loadChecklistTemplate.load(
        id,
        userContractId
      );

      if (!checklistTemplate) {
        return notFound(new Error("Checklist template not found"));
      }

      return ok(checklistTemplate);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

