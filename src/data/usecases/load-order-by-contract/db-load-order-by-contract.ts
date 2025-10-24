import { type LoadOrderByContract } from "../../../domain/usecases/load-order-by-contract";
import { type OrderModel } from "../../../domain/models/order";
import { type LoadOrderRepository } from "../../protocols/db/order/load-order-repository";

export class DbLoadOrderByContract implements LoadOrderByContract {
  constructor(private readonly loadOrderRepository: LoadOrderRepository) {}

  async load(id: string, contractId: string): Promise<OrderModel | null> {
    const order = await this.loadOrderRepository.load(id);
    
    // Validate that the order belongs to the user's contract
    if (!order || order.contractId !== contractId) {
      return null;
    }
    
    return order;
  }
}
