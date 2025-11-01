import { type WarehouseModel } from "../models/warehouse";

export interface EditWarehouse {
  edit(warehouseData: WarehouseModel): Promise<WarehouseModel>;
}

