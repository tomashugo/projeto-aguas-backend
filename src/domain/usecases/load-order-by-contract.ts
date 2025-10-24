import { type OrderModel } from "../models/order";

export interface LoadOrderByContract {
  load(id: string, contractId: string): Promise<OrderModel | null>;
}
