import { type MaterialOrderWithRelations } from "../models/material-order";

export interface ListMaterialOrder {
  list(
    orderId?: string,
    isRoot?: boolean,
    contractId?: string
  ): Promise<MaterialOrderWithRelations[]>;
}

