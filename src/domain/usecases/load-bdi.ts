import { type OrderModel } from "../models/order";

export interface LoadBdi {
  load(contractId: string): Promise<OrderModel[]>;
}
