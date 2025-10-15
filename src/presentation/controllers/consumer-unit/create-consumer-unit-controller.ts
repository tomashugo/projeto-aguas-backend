import { type CreateConsumerUnit } from "../../../domain/usecases/create-consumer-unit";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateConsumerUnitController implements Controller {
  constructor(private readonly createConsumerUnit: CreateConsumerUnit) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const {
        installation,
        address = null,
        cep = null,
        latitude = null,
        longitude = null,
        meter = null,
        contractId,
        partnerId = null,
      } = httpRequest.body;
      if (!installation || !contractId) {
        return badRequest(
          new Error("installation and contractId are required")
        );
      }
      const consumerUnit = await this.createConsumerUnit.create({
        installation,
        address,
        cep,
        latitude,
        longitude,
        meter,
        contractId,
        partnerId,
      });
      return ok(consumerUnit);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Invalid partnerId" ||
          error.message === "Installation already exists for this contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}
