import { type LoadOrder } from "../../../domain/usecases/load-order";
import { type OrderModel } from "../../../domain/models/order";
import { type LoadOrderRepository } from "../../protocols/db/order/load-order-repository";

export class DbLoadOrder implements LoadOrder {
  constructor(private readonly loadOrderRepository: LoadOrderRepository) {}

  async load(id: string): Promise<OrderModel | null> {
    return await this.loadOrderRepository.load(id);
  }
}
