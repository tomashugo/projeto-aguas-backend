import { ok, serverError } from "../../helpers/http/http-helper";

import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { LoadSetup } from "../../../domain/usecases/load-setup";

export class LoadSetupController implements Controller {
  constructor(private readonly loadSetup: LoadSetup) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const filter = await this.loadSetup.load();
      return ok(filter);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
