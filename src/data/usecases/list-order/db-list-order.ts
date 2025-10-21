import { type ListOrder } from "../../../domain/usecases/list-order";
import { type OrderModel } from "../../../domain/models/order";
import { type ListOrderRepository } from "../../protocols/db/order/list-order-repository";

export class DbListOrder implements ListOrder {
  constructor(private readonly listOrderRepository: ListOrderRepository) {}

  async list(): Promise<OrderModel[]> {
    return await this.listOrderRepository.list();
  }

  async listWithSkip(skip: number): Promise<OrderModel[]> {
    const orders = await this.listOrderRepository.listWithSkip(skip);
    return orders;
  }

  async count(): Promise<number> {
    const total = await this.listOrderRepository.count();
    return total;
  }
}
