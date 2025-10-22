import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListBusinessPartner } from "../../../domain/usecases/list-business-partner";

export class CountBusinessPartnerController implements Controller {
  constructor(private readonly listBusinessPartner: ListBusinessPartner) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const total = await this.listBusinessPartner.count(filterContractId);
      return ok({ total });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
