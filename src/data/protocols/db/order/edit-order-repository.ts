import { type OrderModel } from "../../../../domain/models/order";

export interface EditOrderRepository {
  edit: (data: OrderModel) => Promise<OrderModel>;
}
