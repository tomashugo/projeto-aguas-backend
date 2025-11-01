import {
  ok,
  serverError,
  badRequest,
  notFound,
  forbidden,
} from "../../helpers/http/http-helper";
import { type FinalizeOrder } from "../../../domain/usecases/finalize-order";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class FinalizeOrderController implements Controller {
  constructor(private readonly finalizeOrder: FinalizeOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      console.log('[FinalizeOrderController] Iniciando processamento da finalização de ordem')
      console.log('[FinalizeOrderController] httpRequest.body:', JSON.stringify(httpRequest.body, null, 2))
      console.log('[FinalizeOrderController] httpRequest.params:', JSON.stringify(httpRequest.params, null, 2))
      console.log('[FinalizeOrderController] httpRequest.files:', httpRequest.files ? (Array.isArray(httpRequest.files) ? `Array com ${httpRequest.files.length} arquivos` : 'Não é array') : 'undefined')
      
      const orderData = httpRequest.body;
      const userContractId = httpRequest.params.userContractId;

      console.log('[FinalizeOrderController] OrderData extraído:', {
        id: orderData?.id,
        hasNote: !!orderData?.note,
        hasAttachmentPaths: !!orderData?.attachmentPaths,
        hasAttachments: !!orderData?.attachments,
        hasClosedAt: !!orderData?.closedAt,
        hasWorkDone: !!orderData?.workDone,
        hasMaterials: !!orderData?.materials,
        hasTimeSpent: !!orderData?.timeSpent
      })
      console.log('[FinalizeOrderController] UserContractId:', userContractId)

      // Validate required fields
      if (!orderData || !orderData.id) {
        console.error('[FinalizeOrderController] ERRO: Order ID não encontrado')
        return badRequest(new Error("Order ID is required"));
      }

      if (!userContractId) {
        console.error('[FinalizeOrderController] ERRO: User contract ID não encontrado')
        return badRequest(new Error("User contract ID not found"));
      }

      // Get attachment paths from middleware (set by moveAttachmentsToOrderDir)
      // If attachmentPaths exists, use it; otherwise, fall back to attachments from body (for backward compatibility)
      let attachments: string[] | null = null;
      if (orderData.attachmentPaths && Array.isArray(orderData.attachmentPaths)) {
        attachments = orderData.attachmentPaths;
        console.log('[FinalizeOrderController] Usando attachmentPaths do middleware:', attachments)
      } else if (orderData.attachments && Array.isArray(orderData.attachments)) {
        attachments = orderData.attachments;
        console.log('[FinalizeOrderController] Usando attachments do body (backward compatibility):', attachments)
      } else {
        console.log('[FinalizeOrderController] Nenhum attachment encontrado')
      }

      // Convert timeSpent from string to float if provided
      let timeSpent: number | null = null;
      if (orderData.timeSpent !== undefined && orderData.timeSpent !== null) {
        if (typeof orderData.timeSpent === 'string') {
          const parsed = parseFloat(orderData.timeSpent);
          timeSpent = isNaN(parsed) ? null : parsed;
          console.log('[FinalizeOrderController] timeSpent convertido de string:', orderData.timeSpent, 'para:', timeSpent)
        } else if (typeof orderData.timeSpent === 'number') {
          timeSpent = orderData.timeSpent;
        }
      }

      // Convert closedAt from string to Date if provided
      let closedAt: Date | null = null;
      if (orderData.closedAt) {
        if (typeof orderData.closedAt === 'string') {
          closedAt = new Date(orderData.closedAt);
          if (isNaN(closedAt.getTime())) {
            console.warn('[FinalizeOrderController] Data inválida para closedAt:', orderData.closedAt)
            closedAt = null;
          }
        } else if (orderData.closedAt instanceof Date) {
          closedAt = orderData.closedAt;
        }
      }

      // Use the user's contractId from auth middleware
      const finalizeData = {
        id: orderData.id,
        contractId: userContractId,
        note: orderData.note || null,
        attachments: attachments || null,
        closedAt: closedAt,
        workDone: orderData.workDone || null,
        materials: orderData.materials || null,
        timeSpent: timeSpent,
      };

      console.log('[FinalizeOrderController] Dados para finalização preparados:', {
        id: finalizeData.id,
        contractId: finalizeData.contractId,
        hasNote: !!finalizeData.note,
        attachments: finalizeData.attachments,
        hasClosedAt: !!finalizeData.closedAt,
        hasWorkDone: !!finalizeData.workDone,
        hasMaterials: !!finalizeData.materials,
        timeSpent: finalizeData.timeSpent,
        timeSpentType: typeof finalizeData.timeSpent
      })

      console.log('[FinalizeOrderController] Chamando usecase finalizeOrder.finalize...')
      const finalizedOrder = await this.finalizeOrder.finalize(finalizeData);
      console.log('[FinalizeOrderController] Ordem finalizada com sucesso:', finalizedOrder?.id)
      
      return ok({ order: finalizedOrder });
    } catch (error) {
      console.error('[FinalizeOrderController] ERRO ao processar finalização:', error)
      console.error('[FinalizeOrderController] Tipo do erro:', error?.constructor?.name)
      console.error('[FinalizeOrderController] Mensagem do erro:', (error as Error)?.message)
      console.error('[FinalizeOrderController] Stack trace:', (error as Error)?.stack)
      if (
        error instanceof Error &&
        (error.message === "Order not found" ||
          error.message === "Finalizado status not found for this contract")
      ) {
        console.log('[FinalizeOrderController] Erro tratado como NOT_FOUND:', error.message)
        return notFound(error);
      }

      if (
        error instanceof Error &&
        (error.message === "Order is already finalized" ||
          error.message === "Order does not belong to the provided contract")
      ) {
        console.log('[FinalizeOrderController] Erro tratado como BAD_REQUEST:', error.message)
        return badRequest(error);
      }

      console.error('[FinalizeOrderController] Erro não tratado, retornando SERVER_ERROR')
      return serverError(error as Error);
    }
  }
}
