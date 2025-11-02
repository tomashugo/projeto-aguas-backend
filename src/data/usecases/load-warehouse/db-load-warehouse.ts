import { type WarehouseModel } from "../../../domain/models/warehouse";
import { type LoadWarehouse } from "../../../domain/usecases/load-warehouse";
import { type LoadWarehouseRepository } from "../../protocols/db/warehouse/load-warehouse-repository";

export class DbLoadWarehouse implements LoadWarehouse {
  constructor(
    private readonly loadWarehouseRepository: LoadWarehouseRepository
  ) {}

  async load(id: string): Promise<WarehouseModel | null> {
    const warehouse = await this.loadWarehouseRepository.load(id);
    return warehouse;
  }
}
