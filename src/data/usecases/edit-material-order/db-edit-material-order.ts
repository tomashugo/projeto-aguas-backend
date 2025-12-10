import { type EditMaterialOrder } from "../../../domain/usecases/edit-material-order";
import { type MaterialOrderModel } from "../../../domain/models/material-order";
import { type EditMaterialOrderRepository } from "../../protocols/db/material-order/edit-material-order-repository";

export class DbEditMaterialOrder implements EditMaterialOrder {
  constructor(
    private readonly editMaterialOrderRepository: EditMaterialOrderRepository
  ) {}

  async edit(materialOrder: MaterialOrderModel): Promise<MaterialOrderModel> {
    return await this.editMaterialOrderRepository.edit(materialOrder);
  }
}







