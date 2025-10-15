import { type OrderModel } from "../../../../domain/models/order";

export interface ListOrderRepository {
  list: () => Promise<OrderModel[]>;
}
