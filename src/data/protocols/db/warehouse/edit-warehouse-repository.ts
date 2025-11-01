import { type WarehouseModel } from "../../../../domain/models/warehouse";

export interface EditWarehouseRepository {
  edit: (data: WarehouseModel) => Promise<WarehouseModel>;
}

