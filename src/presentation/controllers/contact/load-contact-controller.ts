import { ok, serverError } from "../../helpers/http/http-helper";
import { notFound } from "../../helpers/http/http-helper";
import { type LoadContact } from "../../../domain/usecases/load-contact";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadContactController implements Controller {
  constructor(private readonly loadContact: LoadContact) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return notFound(new Error("Contact ID is required"));
      }
      const contact = await this.loadContact.load(id);
      if (!contact) {
        return notFound(new Error("Contact not found"));
      }
      return ok({ contact });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
