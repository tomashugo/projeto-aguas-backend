import { type ListOrder } from "../../../domain/usecases/list-order";
import { type OrderModel } from "../../../domain/models/order";
import { type ListOrderRepository } from "../../protocols/db/order/list-order-repository";

export class DbListOrder implements ListOrder {
  constructor(private readonly listOrderRepository: ListOrderRepository) {}

  async list(): Promise<OrderModel[]> {
    return await this.listOrderRepository.list();
  }
}
