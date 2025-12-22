import { ok, serverError, badRequest, notFound } from "../../helpers/http/http-helper";
import { type DeleteBase } from "../../../domain/usecases/delete-base";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class DeleteBaseController implements Controller {
  constructor(private readonly deleteBase: DeleteBase) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("Base ID is required"));
      }
      await this.deleteBase.delete(id);
      return ok({ message: "Base deleted successfully" });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        return notFound(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}

