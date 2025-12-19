import { type LoadChecklistResponse } from "../../../domain/usecases/load-checklist-response";
import { badRequest, notFound, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadChecklistResponseController implements Controller {
  constructor(private readonly loadChecklistResponse: LoadChecklistResponse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, userContractId, root } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("id is required"));
      }

      // Root users: can access any checklist response (no contractId filter)
      const checklistResponse = await this.loadChecklistResponse.load(
        id,
        root === "true" ? undefined : userContractId
      );

      if (!checklistResponse) {
        return notFound(new Error("Checklist response not found"));
      }

      return ok(checklistResponse);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

