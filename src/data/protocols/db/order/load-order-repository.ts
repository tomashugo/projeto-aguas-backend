import { type OrderModel } from "../../../../domain/models/order";

export interface LoadOrderRepository {
  load: (id: string) => Promise<OrderModel | null>;
}
