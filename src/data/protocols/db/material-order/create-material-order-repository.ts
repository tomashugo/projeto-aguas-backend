import { type MaterialOrderModel } from "../../../../domain/models/material-order";
import { type CreateMaterialOrderModel } from "../../../../domain/usecases/create-material-order";

export interface CreateMaterialOrderRepository {
  create(materialOrder: CreateMaterialOrderModel): Promise<MaterialOrderModel>;
}







