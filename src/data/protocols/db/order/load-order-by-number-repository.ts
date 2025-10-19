import { type OrderModel } from "../../../../domain/models/order";

export interface LoadOrderByNumberRepository {
  loadByNumberAndContractId(number: string, contractId: string): Promise<OrderModel | null>;
}
