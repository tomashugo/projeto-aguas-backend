import { type FinalizeOrder } from "../../../domain/usecases/finalize-order";
import { type FinalizeOrderModel } from "../../../domain/usecases/finalize-order";
import { type FinalizeOrderRepository } from "../../protocols/db/order/finalize-order-repository";

export class DbFinalizeOrder implements FinalizeOrder {
  constructor(
    private readonly finalizeOrderRepository: FinalizeOrderRepository
  ) {}

  async finalize(orderData: FinalizeOrderModel): Promise<FinalizeOrderModel> {
    console.log('[DbFinalizeOrder] Iniciando finalização da ordem')
    console.log('[DbFinalizeOrder] OrderData recebido:', {
      id: orderData.id,
      contractId: orderData.contractId,
      hasNote: !!orderData.note,
      attachments: orderData.attachments,
      hasClosedAt: !!orderData.closedAt,
      hasWorkDone: !!orderData.workDone,
      hasMaterials: !!orderData.materials,
      hasTimeSpent: orderData.timeSpent !== null
    })
    
    try {
      const result = await this.finalizeOrderRepository.finalize(orderData);
      console.log('[DbFinalizeOrder] Ordem finalizada com sucesso:', result?.id)
      return result;
    } catch (error) {
      console.error('[DbFinalizeOrder] ERRO ao finalizar ordem:', error)
      console.error('[DbFinalizeOrder] Tipo do erro:', error?.constructor?.name)
      console.error('[DbFinalizeOrder] Mensagem do erro:', (error as Error)?.message)
      console.error('[DbFinalizeOrder] Stack trace:', (error as Error)?.stack)
      throw error;
    }
  }
}
