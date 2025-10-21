import { type OrderModel } from "../../../../domain/models/order";

export interface ListOrderRepository {
  list: () => Promise<OrderModel[]>;
  listWithSkip(skip: number): Promise<OrderModel[]>;
  count(): Promise<number>;
}
