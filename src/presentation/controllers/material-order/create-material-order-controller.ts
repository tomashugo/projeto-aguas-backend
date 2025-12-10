import { type CreateMaterialOrder } from "../../../domain/usecases/create-material-order";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateMaterialOrderController implements Controller {
  constructor(private readonly createMaterialOrder: CreateMaterialOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { quantity, orderId, materialId, warehouseId } = httpRequest.body;
      if (!quantity || !orderId || !materialId) {
        return badRequest(
          new Error("quantity, orderId and materialId are required")
        );
      }
      const materialOrder = await this.createMaterialOrder.create({
        quantity,
        orderId,
        materialId,
        warehouseId: warehouseId ?? null,
      });
      return ok(materialOrder);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid orderId" ||
          error.message === "Invalid materialId" ||
          error.message === "Invalid warehouseId" ||
          error.message ===
            "Material does not belong to the same contract as the order" ||
          error.message ===
            "Warehouse does not belong to the same contract as the order")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}







