import { type NiOrder } from "../../../domain/usecases/ni-order";
import { type NiOrderModel } from "../../../domain/usecases/ni-order";
import { type OrderModel } from "../../../domain/models/order";
import { type NiOrderRepository } from "../../protocols/db/order/ni-order-repository";

export class DbNiOrder implements NiOrder {
  constructor(private readonly niOrderRepository: NiOrderRepository) {}

  async finalize(orderData: NiOrderModel): Promise<OrderModel> {
    return await this.niOrderRepository.niOrder(orderData);
  }
}
