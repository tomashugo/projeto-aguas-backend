import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditContact } from "../../../domain/usecases/edit-contact";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditContactController implements Controller {
  constructor(private readonly editContact: EditContact) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contactData = httpRequest.body;
      if (!contactData || !contactData.id) {
        return badRequest(new Error("Contact ID is required"));
      }
      const contact = await this.editContact.edit(contactData);
      return ok({ contact });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Contact ID is required" ||
          error.message === "Contract not found" ||
          error.message === "Contact type not found")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}
