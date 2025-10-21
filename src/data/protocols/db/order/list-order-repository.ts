import { type OrderModel } from "../../../../domain/models/order";

export interface ListOrderRepository {
  list: (contractId?: string) => Promise<OrderModel[]>;
  listWithSkip(skip: number, contractId?: string): Promise<OrderModel[]>;
  count(contractId?: string): Promise<number>;
}
