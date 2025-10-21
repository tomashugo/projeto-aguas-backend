import { type OrderModel } from "../models/order";

export interface ListOrder {
  list(): Promise<OrderModel[]>;
  listWithSkip(skip: number): Promise<OrderModel[]>;
  count(): Promise<number>;
}
