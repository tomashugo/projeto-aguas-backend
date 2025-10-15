import { ok, serverError } from "../../helpers/http/http-helper";
import { notFound } from "../../helpers/http/http-helper";
import { type LoadBusinessPartner } from "../../../domain/usecases/load-business-partner";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadBusinessPartnerController implements Controller {
  constructor(private readonly loadBusinessPartner: LoadBusinessPartner) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return notFound(new Error("Business Partner ID is required"));
      }
      const businessPartner = await this.loadBusinessPartner.load(id);
      if (!businessPartner) {
        return notFound(new Error("Business Partner not found"));
      }
      return ok({ businessPartner });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
