import { type CreateWarehouse } from "../../../domain/usecases/create-warehouse";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateWarehouseController implements Controller {
  constructor(private readonly createWarehouse: CreateWarehouse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, contractId, address } = httpRequest.body;
      if (!name || !contractId) {
        return badRequest(new Error("name and contractId are required"));
      }
      const warehouse = await this.createWarehouse.create({
        name,
        contractId,
        address: address ?? null,
      });
      return ok(warehouse);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Warehouse name already in use for this contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

