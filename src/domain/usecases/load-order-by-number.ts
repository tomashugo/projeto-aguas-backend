import { type OrderModel } from "../models/order";

export interface LoadOrderByNumber {
  loadByNumberAndContractId(number: string, contractId: string): Promise<OrderModel | null>;
}
