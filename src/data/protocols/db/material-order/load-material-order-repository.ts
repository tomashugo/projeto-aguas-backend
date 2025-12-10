import { type MaterialOrderModel } from "../../../../domain/models/material-order";

export interface LoadMaterialOrderRepository {
  load(id: string): Promise<MaterialOrderModel | null>;
}







