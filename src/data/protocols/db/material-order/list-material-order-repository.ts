import { type MaterialOrderWithRelations } from "../../../../domain/models/material-order";

export interface ListMaterialOrderRepository {
  list(
    orderId?: string,
    isRoot?: boolean,
    contractId?: string
  ): Promise<MaterialOrderWithRelations[]>;
}

