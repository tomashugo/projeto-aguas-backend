import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditMaterialOrder } from "../../../domain/usecases/edit-material-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditMaterialOrderController implements Controller {
  constructor(private readonly editMaterialOrder: EditMaterialOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const materialOrderData = httpRequest.body;
      if (!materialOrderData || !materialOrderData.id) {
        return badRequest(new Error("MaterialOrder ID is required"));
      }
      const materialOrder = await this.editMaterialOrder.edit(
        materialOrderData
      );
      return ok({ materialOrder });
    } catch (error) {
      console.error("Erro no EditMaterialOrderController:", error);
      if (
        error instanceof Error &&
        (error.message === "MaterialOrder ID is required" ||
          error.message === "MaterialOrder not found" ||
          error.message === "Invalid materialId" ||
          error.message === "Invalid warehouseId" ||
          error.message === "OrderId cannot be changed" ||
          error.message ===
            "Material does not belong to the same contract as the order" ||
          error.message ===
            "Warehouse does not belong to the same contract as the order" ||
          error.message.includes("Erro ao atualizar materialOrder"))
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}







