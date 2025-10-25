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
      const {
        name,
        email,
        userType,
        contractId,
        password,
        passwordConfirmation,
        root,
      } = httpRequest.body;

      if (!id) {
        return badRequest(new Error("ID é obrigatório"));
      }

      const accountData: any = {};
      if (name !== undefined) accountData.name = name;
      if (email !== undefined) accountData.email = email;
      if (userType !== undefined) accountData.userType = userType;
      if (contractId !== undefined) accountData.contractId = contractId;
      if (root !== undefined) accountData.root = root;

      // Validação de senha
      if (password && passwordConfirmation) {
        if (password !== passwordConfirmation) {
          return badRequest(
            new Error("Senha e confirmação de senha não coincidem")
          );
        }
        if (password.trim().length === 0) {
          return badRequest(new Error("Senha não pode estar vazia"));
        }
        accountData.password = password;
      } else if (password || passwordConfirmation) {
        return badRequest(
          new Error(
            "Ambos os campos 'password' e 'passwordConfirmation' devem ser fornecidos"
          )
        );
      }

      if (Object.keys(accountData).length === 0) {
        return badRequest(
          new Error("Pelo menos um campo deve ser fornecido para edição")
        );
      }

      const account = await this.editAccount.edit(id, accountData);

      if (!account) {
        return notFound(new Error("Conta não encontrada"));
      }

      // Remove password from response
      const { password: _, ...accountDataResponse } = account;
      return ok(accountDataResponse);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
