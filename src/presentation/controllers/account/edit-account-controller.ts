import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { EditAccount } from "../../../domain/usecases/edit-account";

export class EditAccountController implements Controller {
  constructor(private readonly editAccount: EditAccount) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    console.log("httpRequest", httpRequest);
    try {
      const { id } = httpRequest.params;
      const { name, email, userType, contractId } = httpRequest.body;

      if (!id) {
        return badRequest(new Error("ID é obrigatório"));
      }

      const accountData: any = {};
      if (name !== undefined) accountData.name = name;
      if (email !== undefined) accountData.email = email;
      if (userType !== undefined) accountData.userType = userType;
      if (contractId !== undefined) accountData.contractId = contractId;

      if (Object.keys(accountData).length === 0) {
        return badRequest(
          new Error("Pelo menos um campo deve ser fornecido para edição")
        );
      }

      const account = await this.editAccount.edit(id, accountData);

      if (!account) {
        return notFound();
      }

      // Remove password from response
      const { password, ...accountDataResponse } = account;
      return ok(accountDataResponse);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
