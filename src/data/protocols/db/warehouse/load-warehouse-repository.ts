import { type WarehouseModel } from "../../../../domain/models/warehouse";

export interface LoadWarehouseRepository {
  load(id: string): Promise<WarehouseModel | null>;
}
