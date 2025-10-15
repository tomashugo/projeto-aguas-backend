import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListContactType } from "../../../domain/usecases/list-contact-type";

export class ListContactTypeController implements Controller {
  constructor(private readonly listContactType: ListContactType) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contactTypes = await this.listContactType.list();
      return ok({ contactTypes });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
