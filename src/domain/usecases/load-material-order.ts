import { type MaterialOrderModel } from "../models/material-order";

export interface LoadMaterialOrder {
  load(id: string): Promise<MaterialOrderModel | null>;
}







