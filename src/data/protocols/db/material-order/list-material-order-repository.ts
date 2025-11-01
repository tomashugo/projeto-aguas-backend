import { type MaterialOrderWithRelations } from "../../../../domain/models/material-order";

export interface ListMaterialOrderRepository {
  list(orderId?: string): Promise<MaterialOrderWithRelations[]>;
}

