import {
  type CreateWarehouse,
  type CreateWarehouseModel,
} from "../../../domain/usecases/create-warehouse";
import { type WarehouseModel } from "../../../domain/models/warehouse";
import { type CreateWarehouseRepository } from "../../protocols/db/warehouse/create-warehouse-repository";

export class DbCreateWarehouse implements CreateWarehouse {
  constructor(
    private readonly createWarehouseRepository: CreateWarehouseRepository
  ) {}

  async create(warehouse: CreateWarehouseModel): Promise<WarehouseModel> {
    return await this.createWarehouseRepository.create(warehouse);
  }
}

