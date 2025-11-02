import {
  ok,
  serverError,
  notFound,
  badRequest,
  forbidden,
} from "../../helpers/http/http-helper";
import { type LoadWarehouse } from "../../../domain/usecases/load-warehouse";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadWarehouseController implements Controller {
  constructor(private readonly loadWarehouse: LoadWarehouse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, root, userContractId } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("Warehouse ID is required"));
      }

      const warehouse = await this.loadWarehouse.load(id);

      if (!warehouse) {
        return notFound(new Error("Warehouse not found"));
      }

      // Root users: can access any warehouse
      if (root === "true") {
        return ok({ warehouse });
      }

      // Non-root users: can only access warehouses from their contract
      if (warehouse.contractId !== userContractId) {
        return forbidden(
          new Error("You do not have permission to access this warehouse")
        );
      }

      return ok({ warehouse });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
