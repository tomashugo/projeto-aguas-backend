import { prisma } from "../helpers/prisma-client";
import { type OrderModel } from "../../../../domain/models/order";
import { type CreateOrderModel } from "../../../../domain/usecases/create-order";
import { type CreateOrderRepository } from "../../../../data/protocols/db/order/create-order-repository";
import { type ListOrderRepository } from "../../../../data/protocols/db/order/list-order-repository";
import { type LoadOrderRepository } from "../../../../data/protocols/db/order/load-order-repository";
import { type LoadOrderByNumberRepository } from "../../../../data/protocols/db/order/load-order-by-number-repository";
import { type EditOrderRepository } from "../../../../data/protocols/db/order/edit-order-repository";
import { type ListOrderByStatusRepository } from "../../../../data/protocols/db/order/list-order-by-status-repository";
import { type FinalizeOrderRepository } from "../../../../data/protocols/db/order/finalize-order-repository";
import { type FinalizeOrderModel } from "../../../../domain/usecases/finalize-order";
import { type NiOrderRepository } from "../../../../data/protocols/db/order/ni-order-repository";
import { type NiOrderModel } from "../../../../domain/usecases/ni-order";

export class OrderPostgresqlRepository
  implements
    CreateOrderRepository,
    ListOrderRepository,
    LoadOrderRepository,
    LoadOrderByNumberRepository,
    EditOrderRepository,
    ListOrderByStatusRepository,
    FinalizeOrderRepository,
    NiOrderRepository
{
  async create(order: CreateOrderModel): Promise<OrderModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({ where: { id: order.contractId } })) ==
      null
    ) {
      throw new Error("Invalid contractId");
    }

    // Validate optional consumerUnit if provided
    if (order.consumerUnitId) {
      const consumerUnit = await prisma.consumerUnit.findUnique({
        where: { id: order.consumerUnitId },
      });
      if (!consumerUnit) {
        throw new Error("Invalid consumerUnitId");
      }
      // Ensure consumerUnit belongs to same contract
      if (consumerUnit.contractId !== order.contractId) {
        throw new Error(
          "ConsumerUnit does not belong to the provided contract"
        );
      }
    }

    // Validate optional serviceType if provided
    if (order.serviceTypeId) {
      const serviceType = await prisma.serviceType.findUnique({
        where: { id: order.serviceTypeId },
      });
      if (!serviceType) {
        throw new Error("Invalid serviceTypeId");
      }
    }

    // Validate optional status if provided
    if (order.statusId) {
      const status = await prisma.status.findUnique({
        where: { id: order.statusId },
      });
      if (!status) {
        throw new Error("Invalid statusId");
      }
    }

    return (await prisma.order.create({
      data: {
        number: order.number,
        origin: order.origin ?? null,
        note: order.note ?? null,
        attachments: order.attachments ?? [],
        closedAt: order.closedAt ?? null,
        contractId: order.contractId,
        consumerUnitId: order.consumerUnitId ?? null,
        serviceTypeId: order.serviceTypeId ?? null,
        statusId: order.statusId ?? null,
      },
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    })) as unknown as OrderModel;
  }

  async list(contractId?: string): Promise<OrderModel[]> {
    const whereClause = contractId ? { contractId } : {};

    return (await prisma.order.findMany({
      where: whereClause,
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    })) as unknown as OrderModel[];
  }

  async listWithSkip(skip: number, contractId?: string): Promise<OrderModel[]> {
    const whereClause = contractId ? { contractId } : {};

    return (await prisma.order.findMany({
      where: whereClause,
      skip: skip,
      take: 20, // Limite padrão do sistema
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
      orderBy: { createdAt: "desc" }, // Ordenação consistente
    })) as unknown as OrderModel[];
  }

  async count(contractId?: string): Promise<number> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.order.count({ where: whereClause });
  }

  async load(id: string): Promise<OrderModel | null> {
    return (await prisma.order.findUnique({
      where: { id },
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    })) as unknown as OrderModel | null;
  }

  async loadByNumberAndContractId(
    number: string,
    contractId: string
  ): Promise<OrderModel | null> {
    return (await prisma.order.findFirst({
      where: {
        number,
        contractId,
      },
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    })) as unknown as OrderModel | null;
  }

  async edit(orderData: OrderModel): Promise<OrderModel> {
    if (!orderData.id) {
      throw new Error("Order ID is required");
    }

    // Validate contract if changed
    if (orderData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: orderData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    // Validate consumerUnit if provided
    if (orderData.consumerUnitId) {
      const consumerUnit = await prisma.consumerUnit.findUnique({
        where: { id: orderData.consumerUnitId },
      });
      if (!consumerUnit) {
        throw new Error("ConsumerUnit not found");
      }
      // Ensure consumerUnit belongs to same contract
      if (
        orderData.contractId &&
        consumerUnit.contractId !== orderData.contractId
      ) {
        throw new Error(
          "ConsumerUnit does not belong to the provided contract"
        );
      }
    }

    // Validate serviceType if provided
    if (orderData.serviceTypeId) {
      const serviceType = await prisma.serviceType.findUnique({
        where: { id: orderData.serviceTypeId },
      });
      if (!serviceType) {
        throw new Error("ServiceType not found");
      }
    }

    // Validate status if provided
    if (orderData.statusId) {
      const status = await prisma.status.findUnique({
        where: { id: orderData.statusId },
      });
      if (!status) {
        throw new Error("Status not found");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = orderData;
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return (await prisma.order.update({
      where: { id },
      data: filteredData,
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    })) as unknown as OrderModel;
  }

  async listByStatusName(
    statusName: string,
    contractId: string,
    limit: number
  ): Promise<OrderModel[]> {
    // First, find the status by name
    const status = await prisma.status.findFirst({
      where: {
        name: statusName,
      },
    });

    if (!status) {
      return []; // Return empty array if status not found
    }

    // Then find orders with that statusId and contractId
    return (await prisma.order.findMany({
      where: {
        statusId: status.id,
        contractId: contractId,
      },
      take: limit,
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    })) as unknown as OrderModel[];
  }

  async finalize(orderData: FinalizeOrderModel): Promise<FinalizeOrderModel> {
    console.log('[OrderPostgresqlRepository] Iniciando finalização da ordem no banco')
    console.log('[OrderPostgresqlRepository] OrderData:', {
      id: orderData.id,
      contractId: orderData.contractId,
      attachments: orderData.attachments,
      attachmentsType: Array.isArray(orderData.attachments) ? 'array' : typeof orderData.attachments,
      attachmentsLength: Array.isArray(orderData.attachments) ? orderData.attachments.length : 'N/A'
    })
    
    // Load the order with status to check if already finalized
    console.log('[OrderPostgresqlRepository] Buscando ordem no banco...')
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderData.id },
      include: {
        status: true,
      },
    });

    if (!existingOrder) {
      console.error('[OrderPostgresqlRepository] ERRO: Ordem não encontrada com id:', orderData.id)
      throw new Error("Order not found");
    }

    console.log('[OrderPostgresqlRepository] Ordem encontrada:', {
      id: existingOrder.id,
      contractId: existingOrder.contractId,
      statusName: existingOrder.status?.name,
      currentAttachments: existingOrder.attachments,
      currentAttachmentsType: Array.isArray(existingOrder.attachments) ? 'array' : typeof existingOrder.attachments
    })

    // Check if order belongs to the provided contractId
    if (existingOrder.contractId !== orderData.contractId) {
      console.error('[OrderPostgresqlRepository] ERRO: Ordem não pertence ao contrato. Order contractId:', existingOrder.contractId, 'Requested contractId:', orderData.contractId)
      throw new Error("Order does not belong to the provided contract");
    }

    // Check if order is already finalized
    if (existingOrder.status?.name === "Finalizado") {
      console.error('[OrderPostgresqlRepository] ERRO: Ordem já está finalizada')
      throw new Error("Order is already finalized");
    }

    // Find the "Finalizado" status globally
    console.log('[OrderPostgresqlRepository] Buscando status "Finalizado"...')
    const finalizedStatus = await prisma.status.findFirst({
      where: {
        name: "Finalizado",
      },
    });

    if (!finalizedStatus) {
      console.error('[OrderPostgresqlRepository] ERRO: Status "Finalizado" não encontrado no banco')
      throw new Error("Finalizado status not found");
    }

    console.log('[OrderPostgresqlRepository] Status "Finalizado" encontrado:', finalizedStatus.id)

    // Update the order with new fields and set status to "Finalizado"
    const updateData = {
      note: orderData.note !== undefined ? orderData.note : existingOrder.note,
      attachments:
        orderData.attachments !== undefined
          ? orderData.attachments || []
          : existingOrder.attachments,
      closedAt:
        orderData.closedAt !== undefined
          ? orderData.closedAt
          : existingOrder.closedAt,
      workDone:
        orderData.workDone !== undefined
          ? orderData.workDone
          : existingOrder.workDone,
      materials:
        orderData.materials !== undefined
          ? orderData.materials
          : existingOrder.materials,
      timeSpent:
        orderData.timeSpent !== undefined
          ? orderData.timeSpent
          : existingOrder.timeSpent,
      statusId: finalizedStatus.id,
    };

    console.log('[OrderPostgresqlRepository] Dados para atualização preparados:', {
      note: updateData.note ? 'presente' : 'nulo/indefinido',
      attachments: updateData.attachments,
      attachmentsType: Array.isArray(updateData.attachments) ? 'array' : typeof updateData.attachments,
      attachmentsLength: Array.isArray(updateData.attachments) ? updateData.attachments.length : 'N/A',
      closedAt: updateData.closedAt ? updateData.closedAt.toISOString() : 'nulo',
      workDone: updateData.workDone ? 'presente' : 'nulo/indefinido',
      materials: updateData.materials ? 'presente' : 'nulo/indefinido',
      timeSpent: updateData.timeSpent !== null && updateData.timeSpent !== undefined ? updateData.timeSpent : 'nulo/indefinido',
      statusId: updateData.statusId
    })

    console.log('[OrderPostgresqlRepository] Executando update no banco...')
    try {
      const updatedOrder = await prisma.order.update({
        where: { id: orderData.id },
        data: updateData,
        include: {
          contract: true,
          consumerUnit: {
            include: {
              partner: true,
            },
          },
          serviceType: true,
          status: true,
        },
      });

      console.log('[OrderPostgresqlRepository] Ordem atualizada com sucesso:', {
        id: updatedOrder.id,
        statusName: updatedOrder.status?.name,
        attachmentsCount: Array.isArray(updatedOrder.attachments) ? updatedOrder.attachments.length : 'N/A'
      })

      return updatedOrder as unknown as FinalizeOrderModel;
    } catch (dbError) {
      console.error('[OrderPostgresqlRepository] ERRO ao atualizar ordem no banco:', dbError)
      console.error('[OrderPostgresqlRepository] Tipo do erro:', dbError?.constructor?.name)
      console.error('[OrderPostgresqlRepository] Mensagem do erro:', (dbError as Error)?.message)
      console.error('[OrderPostgresqlRepository] Stack trace:', (dbError as Error)?.stack)
      throw dbError;
    }
  }

  async niOrder(orderData: NiOrderModel): Promise<OrderModel> {
    // Load the order with status to check if already has "Não Inspecionado" status
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderData.id },
      include: {
        status: true,
      },
    });

    if (!existingOrder) {
      throw new Error("Order not found");
    }

    // Check if order belongs to the provided contractId
    if (existingOrder.contractId !== orderData.contractId) {
      throw new Error("Order does not belong to the provided contract");
    }

    // Check if order is already with "Não Inspecionado" status
    if (existingOrder.status?.name === "Não Inspecionado") {
      throw new Error("Order is already not inspected");
    }

    // Find the "Não Inspecionado" status
    const notInspectedStatus = await prisma.status.findFirst({
      where: {
        name: "Não Inspecionado",
      },
    });

    if (!notInspectedStatus) {
      throw new Error("Não Inspecionado status not found");
    }

    // Update the order with note, closedAt and set status to "Não Inspecionado"
    const updateData = {
      note: orderData.note !== undefined ? orderData.note : existingOrder.note,
      closedAt: new Date(), // Set current date and time
      statusId: notInspectedStatus.id,
    };

    const updatedOrder = await prisma.order.update({
      where: { id: orderData.id },
      data: updateData,
      include: {
        contract: true,
        consumerUnit: {
          include: {
            partner: true,
          },
        },
        serviceType: true,
        status: true,
      },
    });

    return updatedOrder as unknown as OrderModel;
  }
}
