import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError, notFound } from "../../helpers/http/http-helper";
import { LoadAccountById } from "../../../domain/usecases/load-account-by-id";

export class LoadAccountByIdController implements Controller {
  constructor(private readonly loadAccountById: LoadAccountById) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      const account = await this.loadAccountById.loadById(id);

      if (!account) {
        return notFound(new Error('Account not found'));
      }

      // Remove password from response
      const { password, ...accountData } = account;
      return ok(accountData);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
