import { type MaterialOrderModel } from "../models/material-order";

export interface EditMaterialOrder {
  edit(materialOrder: MaterialOrderModel): Promise<MaterialOrderModel>;
}







