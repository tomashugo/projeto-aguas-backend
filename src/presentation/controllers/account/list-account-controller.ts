import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListAccount } from "../../../domain/usecases/list-account";

export class ListAccountController implements Controller {
  constructor(private readonly listAccount: ListAccount) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const accounts = await this.listAccount.list();
      return ok({ accounts });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
