import { type WarehouseModel } from "../../../../domain/models/warehouse";
import { type CreateWarehouseModel } from "../../../../domain/usecases/create-warehouse";

export interface CreateWarehouseRepository {
  create: (data: CreateWarehouseModel) => Promise<WarehouseModel>;
}

