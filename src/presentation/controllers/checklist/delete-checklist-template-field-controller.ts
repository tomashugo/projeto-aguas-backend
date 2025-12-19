import { type DeleteChecklistTemplateField } from "../../../domain/usecases/delete-checklist-template-field";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class DeleteChecklistTemplateFieldController implements Controller {
  constructor(
    private readonly deleteChecklistTemplateField: DeleteChecklistTemplateField
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, userContractId, root } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("id is required"));
      }

      // Root users: can delete any checklist template field (no contractId filter)
      // Non-root users: must provide userContractId
      const contractId = root === "true" ? undefined : userContractId;

      if (!contractId && root !== "true") {
        return badRequest(new Error("userContractId is required"));
      }

      await this.deleteChecklistTemplateField.delete(id, contractId);

      return ok({
        message: "Checklist template field deleted successfully",
      });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Checklist template field not found" ||
          error.message ===
            "Cannot delete checklist template field with existing responses")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

