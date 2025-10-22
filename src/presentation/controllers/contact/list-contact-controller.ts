import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListContact } from "../../../domain/usecases/list-contact";

export class ListContactController implements Controller {
  constructor(private readonly listContact: ListContact) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const contacts = await this.listContact.list(filterContractId);
      return ok({ contacts });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
