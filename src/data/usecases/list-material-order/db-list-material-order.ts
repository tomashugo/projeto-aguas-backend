import { type ListMaterialOrder } from "../../../domain/usecases/list-material-order";
import { type MaterialOrderWithRelations } from "../../../domain/models/material-order";
import { type ListMaterialOrderRepository } from "../../protocols/db/material-order/list-material-order-repository";

export class DbListMaterialOrder implements ListMaterialOrder {
  constructor(
    private readonly listMaterialOrderRepository: ListMaterialOrderRepository
  ) {}

  async list(
    orderId?: string,
    isRoot?: boolean,
    contractId?: string
  ): Promise<MaterialOrderWithRelations[]> {
    return await this.listMaterialOrderRepository.list(
      orderId,
      isRoot,
      contractId
    );
  }
}

