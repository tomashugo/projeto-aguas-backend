import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditWarehouse } from "../../../domain/usecases/edit-warehouse";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditWarehouseController implements Controller {
  constructor(private readonly editWarehouse: EditWarehouse) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const warehouseData = httpRequest.body;
      if (!warehouseData || !warehouseData.id) {
        return badRequest(new Error("Warehouse ID is required"));
      }
      const warehouse = await this.editWarehouse.edit(warehouseData);
      return ok({ warehouse });
    } catch (error) {
      console.error("Erro no EditWarehouseController:", error);
      if (
        error instanceof Error &&
        (error.message === "Warehouse ID is required" ||
          error.message === "Warehouse name already in use for this contract" ||
          error.message === "Warehouse not found" ||
          error.message === "Contract not found" ||
          error.message.includes("Erro ao atualizar warehouse"))
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

