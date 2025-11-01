import { type WarehouseModel } from "../../../../domain/models/warehouse";

export interface ListWarehouseRepository {
  list: (contractId?: string) => Promise<WarehouseModel[]>;
}

