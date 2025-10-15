import { type OrderModel } from "../models/order";

export interface LoadOrder {
  load(id: string): Promise<OrderModel | null>;
}
