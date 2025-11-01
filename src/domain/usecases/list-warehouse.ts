import { type WarehouseModel } from "../models/warehouse";

export interface ListWarehouse {
  list(contractId?: string): Promise<WarehouseModel[]>;
}

