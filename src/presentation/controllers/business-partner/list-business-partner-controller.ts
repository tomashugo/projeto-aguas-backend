import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListBusinessPartner } from "../../../domain/usecases/list-business-partner";

export class ListBusinessPartnerController implements Controller {
  constructor(private readonly listBusinessPartner: ListBusinessPartner) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { skip } = httpRequest.params;
      let businessPartners;

      if (skip === undefined) {
        businessPartners = await this.listBusinessPartner.list();
      } else {
        businessPartners = await this.listBusinessPartner.listWithSkip(parseInt(skip));
      }

      return ok({ businessPartners });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
