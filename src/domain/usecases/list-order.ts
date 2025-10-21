import { type OrderModel } from "../models/order";

export interface ListOrder {
  list(contractId?: string): Promise<OrderModel[]>;
  listWithSkip(skip: number, contractId?: string): Promise<OrderModel[]>;
  count(contractId?: string): Promise<number>;
}
