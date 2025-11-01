import { type FinalizeOrder } from "../../../domain/usecases/finalize-order";
import { type FinalizeOrderModel } from "../../../domain/usecases/finalize-order";
import { type FinalizeOrderRepository } from "../../protocols/db/order/finalize-order-repository";

export class DbFinalizeOrder implements FinalizeOrder {
  constructor(
    private readonly finalizeOrderRepository: FinalizeOrderRepository
  ) {}

  async finalize(orderData: FinalizeOrderModel): Promise<FinalizeOrderModel> {
    try {
      const result = await this.finalizeOrderRepository.finalize(orderData);
      return result;
    } catch (error) {
      console.error("[DbFinalizeOrder] ERRO ao finalizar ordem:", error);
      console.error(
        "[DbFinalizeOrder] Tipo do erro:",
        error?.constructor?.name
      );
      console.error(
        "[DbFinalizeOrder] Mensagem do erro:",
        (error as Error)?.message
      );
      console.error("[DbFinalizeOrder] Stack trace:", (error as Error)?.stack);
      throw error;
    }
  }
}
