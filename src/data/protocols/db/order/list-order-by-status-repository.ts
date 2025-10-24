import { type OrderModel } from "../../../../domain/models/order";

export interface ListOrderByStatusRepository {
  listByStatusName(
    statusName: string,
    contractId: string,
    limit: number
  ): Promise<OrderModel[]>;
}
