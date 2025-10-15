import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditContract } from "../../../domain/usecases/edit-contract";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditContractController implements Controller {
  constructor(private readonly editContract: EditContract) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contractData = httpRequest.body;
      if (!contractData || !contractData.id) {
        return badRequest(new Error("Contract ID is required"));
      }
      const contract = await this.editContract.edit(contractData);
      return ok({ contract });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Contract ID is required" ||
          error.message === "Plan not found")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}
