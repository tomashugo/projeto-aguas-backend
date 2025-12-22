import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditBase } from "../../../domain/usecases/edit-base";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditBaseController implements Controller {
  constructor(private readonly editBase: EditBase) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const baseData = httpRequest.body;
      if (!baseData || !baseData.id) {
        return badRequest(new Error("Base ID is required"));
      }
      const base = await this.editBase.edit(baseData);
      return ok({ base });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Base ID is required" ||
          error.message === "Contract not found")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}

