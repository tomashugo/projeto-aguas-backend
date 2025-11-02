import { type WarehouseModel } from "../models/warehouse";

export interface LoadWarehouse {
  load(id: string): Promise<WarehouseModel | null>;
}
