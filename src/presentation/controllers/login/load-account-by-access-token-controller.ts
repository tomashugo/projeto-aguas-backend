import { LoadAccountByEmailRepository } from "../../../data/protocols/db/account/load-account-by-email-repository";
import { ok, serverError, unauthorized } from "../../helpers/http/http-helper";

import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadAccountByEmailController implements Controller {
  constructor(
    private readonly loadByEmailAccessToken: LoadAccountByEmailRepository
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountEmail } = httpRequest.params;
      const user = await this.loadByEmailAccessToken.loadByEmail(accountEmail);
      if (user === null) {
        return unauthorized();
      }
      const { password, ...returnData } = user;
      return ok(returnData);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
