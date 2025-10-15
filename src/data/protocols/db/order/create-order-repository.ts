import { type OrderModel } from "../../../../domain/models/order";
import { type CreateOrderModel } from "../../../../domain/usecases/create-order";

export interface CreateOrderRepository {
  create: (data: CreateOrderModel) => Promise<OrderModel>;
}
