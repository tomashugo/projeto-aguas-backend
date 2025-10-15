import {
  type CreateOrder,
  type CreateOrderModel,
} from "../../../domain/usecases/create-order";
import { type OrderModel } from "../../../domain/models/order";
import { type CreateOrderRepository } from "../../protocols/db/order/create-order-repository";

export class DbCreateOrder implements CreateOrder {
  constructor(private readonly createOrderRepository: CreateOrderRepository) {}

  async create(order: CreateOrderModel): Promise<OrderModel> {
    return await this.createOrderRepository.create(order);
  }
}
