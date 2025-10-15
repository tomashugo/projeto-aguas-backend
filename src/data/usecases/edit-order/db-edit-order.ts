import { type EditOrder } from "../../../domain/usecases/edit-order";
import { type OrderModel } from "../../../domain/models/order";
import { type EditOrderRepository } from "../../protocols/db/order/edit-order-repository";

export class DbEditOrder implements EditOrder {
  constructor(private readonly editOrderRepository: EditOrderRepository) {}

  async edit(orderData: OrderModel): Promise<OrderModel> {
    return await this.editOrderRepository.edit(orderData);
  }
}
