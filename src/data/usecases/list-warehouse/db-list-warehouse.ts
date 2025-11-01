import { type ListWarehouse } from "../../../domain/usecases/list-warehouse";
import { type WarehouseModel } from "../../../domain/models/warehouse";
import { type ListWarehouseRepository } from "../../protocols/db/warehouse/list-warehouse-repository";

export class DbListWarehouse implements ListWarehouse {
  constructor(
    private readonly listWarehouseRepository: ListWarehouseRepository
  ) {}

  async list(contractId?: string): Promise<WarehouseModel[]> {
    return await this.listWarehouseRepository.list(contractId);
  }
}

