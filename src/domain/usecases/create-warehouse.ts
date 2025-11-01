import { type WarehouseModel } from "../models/warehouse";

export interface CreateWarehouseModel {
  name: string;
  contractId: string;
  address?: string | null;
}

export interface CreateWarehouse {
  create(warehouse: CreateWarehouseModel): Promise<WarehouseModel>;
}

