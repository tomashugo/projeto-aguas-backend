import { type EditWarehouse } from "../../../domain/usecases/edit-warehouse";
import { type WarehouseModel } from "../../../domain/models/warehouse";
import { type EditWarehouseRepository } from "../../protocols/db/warehouse/edit-warehouse-repository";

export class DbEditWarehouse implements EditWarehouse {
  constructor(
    private readonly editWarehouseRepository: EditWarehouseRepository
  ) {}

  async edit(warehouseData: WarehouseModel): Promise<WarehouseModel> {
    return await this.editWarehouseRepository.edit(warehouseData);
  }
}

