import { ok, serverError, notFound } from "../../helpers/http/http-helper";
import { type LoadBase } from "../../../domain/usecases/load-base";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadBaseController implements Controller {
  constructor(private readonly loadBase: LoadBase) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return notFound(new Error("Base ID is required"));
      }
      const base = await this.loadBase.load(id);
      if (!base) {
        return notFound(new Error("Base not found"));
      }
      return ok({ base });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

