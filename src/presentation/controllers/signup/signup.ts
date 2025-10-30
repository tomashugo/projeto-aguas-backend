import { badRequest, ok, serverError } from "../../helpers/http/http-helper";

import { type AddAccount } from "../../../domain/usecases/add-account";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { type AsyncValidation } from "../../protocols/async-validation";
import { type Validation } from "../../protocols/validation";

export class SignUpController implements Controller {
  constructor(
    private readonly addAccount: AddAccount,
    private readonly validation: Validation,
    private readonly asyncValidation: AsyncValidation
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { root, contractId } = httpRequest.params;

      // Validação de segurança: apenas usuários root podem criar novos usuários
      if (root !== "true") {
        return badRequest(new Error("Only root users can create new accounts"));
      }

      const validationError = this.validation.validate(httpRequest.body);
      if (validationError) {
        return badRequest(validationError);
      }
      const asyncValidationError = await this.asyncValidation.validate(
        httpRequest.body
      );
      if (asyncValidationError) {
        return badRequest(asyncValidationError);
      }
      const {
        name,
        email,
        password,
        root: newUserRoot,
        contractId: newUserContractId,
        userType: newUserUserType,
      } = httpRequest.body;
      const account = await this.addAccount.add({
        name,
        email,
        password,
        root: newUserRoot || false,
        contractId: newUserContractId || null,
        userType: newUserUserType,
      });
      return ok(account);
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
