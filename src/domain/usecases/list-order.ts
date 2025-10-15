import { type OrderModel } from "../models/order";

export interface ListOrder {
  list(): Promise<OrderModel[]>;
}
