import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditBusinessPartner } from "../../../domain/usecases/edit-business-partner";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditBusinessPartnerController implements Controller {
  constructor(private readonly editBusinessPartner: EditBusinessPartner) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const businessPartnerData = httpRequest.body;
      if (!businessPartnerData || !businessPartnerData.id) {
        return badRequest(new Error("Business Partner ID is required"));
      }
      const businessPartner = await this.editBusinessPartner.edit(
        businessPartnerData
      );
      return ok({ businessPartner });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Business Partner ID is required" ||
          error.message === "Contract not found")
      ) {
        return badRequest(error);
      } else {
        return serverError(error as Error);
      }
    }
  }
}
