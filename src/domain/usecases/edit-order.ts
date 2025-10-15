import { type OrderModel } from "../models/order";

export interface EditOrder {
  edit(orderData: OrderModel): Promise<OrderModel>;
}
