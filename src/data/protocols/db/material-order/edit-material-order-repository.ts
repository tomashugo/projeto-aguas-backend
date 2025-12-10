import { type MaterialOrderModel } from "../../../../domain/models/material-order";

export interface EditMaterialOrderRepository {
  edit(materialOrder: MaterialOrderModel): Promise<MaterialOrderModel>;
}







