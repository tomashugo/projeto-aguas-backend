import { type DeleteChecklistTemplate } from "../../../domain/usecases/delete-checklist-template";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class DeleteChecklistTemplateController implements Controller {
  constructor(private readonly deleteChecklistTemplate: DeleteChecklistTemplate) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, userContractId, root } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("id is required"));
      }

      // Root users: can delete any checklist template (no contractId filter)
      // Non-root users: must provide userContractId
      const contractId = root === "true" ? undefined : userContractId;

      if (!contractId && root !== "true") {
        return badRequest(new Error("userContractId is required"));
      }

      await this.deleteChecklistTemplate.delete(id, contractId);

      return ok({ message: "Checklist template deleted successfully" });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Checklist template not found" ||
          error.message === "Cannot delete checklist template with existing responses")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

