import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditConsumerUnit } from "../../../domain/usecases/edit-consumer-unit";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditConsumerUnitController implements Controller {
  constructor(private readonly editConsumerUnit: EditConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const consumerUnitData = httpRequest.body;
      if (!consumerUnitData || !consumerUnitData.id) {
        return badRequest(new Error("ConsumerUnit ID is required"));
      }
      const consumerUnit = await this.editConsumerUnit.edit(consumerUnitData);
      return ok({ consumerUnit });
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "ConsumerUnit ID is required" ||
          error.message === "Contract not found" ||
          error.message === "Partner not found" ||
          error.message === "Installation already exists for this contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
