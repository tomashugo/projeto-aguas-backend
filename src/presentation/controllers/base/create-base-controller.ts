import { CreateBase } from "../../../domain/usecases/create-base";
import { type Controller, type HttpRequest, type HttpResponse } from "../../protocols";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";

export class CreateBaseController implements Controller {
  constructor(private readonly createBase: CreateBase) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const baseData = httpRequest.body;
      if (!baseData) {
        return badRequest(new Error("No base data"));
      }
      const base = await this.createBase.create(baseData);
      return ok({ base });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Name and contractId are required" ||
          error.message === "Contract not found")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}

