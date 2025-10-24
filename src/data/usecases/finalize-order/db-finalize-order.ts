import { type FinalizeOrder } from "../../../domain/usecases/finalize-order";
import { type FinalizeOrderModel } from "../../../domain/usecases/finalize-order";
import { type FinalizeOrderRepository } from "../../protocols/db/order/finalize-order-repository";

export class DbFinalizeOrder implements FinalizeOrder {
  constructor(
    private readonly finalizeOrderRepository: FinalizeOrderRepository
  ) {}

  async finalize(orderData: FinalizeOrderModel): Promise<FinalizeOrderModel> {
    return await this.finalizeOrderRepository.finalize(orderData);
  }
}
