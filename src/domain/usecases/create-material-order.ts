import { type MaterialOrderModel } from "../models/material-order";

export interface CreateMaterialOrderModel {
  quantity: number;
  orderId: string;
  materialId: string;
  warehouseId?: string | null;
}

export interface CreateMaterialOrder {
  create(materialOrder: CreateMaterialOrderModel): Promise<MaterialOrderModel>;
}







