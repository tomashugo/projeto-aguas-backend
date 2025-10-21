import { type ListOrder } from "../../../domain/usecases/list-order";
import { type OrderModel } from "../../../domain/models/order";
import { type ListOrderRepository } from "../../protocols/db/order/list-order-repository";

export class DbListOrder implements ListOrder {
  constructor(private readonly listOrderRepository: ListOrderRepository) {}

  async list(contractId?: string): Promise<OrderModel[]> {
    return await this.listOrderRepository.list(contractId);
  }

  async listWithSkip(skip: number, contractId?: string): Promise<OrderModel[]> {
    const orders = await this.listOrderRepository.listWithSkip(skip, contractId);
    return orders;
  }

  async count(contractId?: string): Promise<number> {
    const total = await this.listOrderRepository.count(contractId);
    return total;
  }
}
