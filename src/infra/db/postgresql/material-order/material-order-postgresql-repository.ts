import { prisma } from "../helpers/prisma-client";
import { type MaterialOrderModel, type MaterialOrderWithRelations } from "../../../../domain/models/material-order";
import { type CreateMaterialOrderModel } from "../../../../domain/usecases/create-material-order";
import { type CreateMaterialOrderRepository } from "../../../../data/protocols/db/material-order/create-material-order-repository";
import { type ListMaterialOrderRepository } from "../../../../data/protocols/db/material-order/list-material-order-repository";
import { type EditMaterialOrderRepository } from "../../../../data/protocols/db/material-order/edit-material-order-repository";
import { type LoadMaterialOrderRepository } from "../../../../data/protocols/db/material-order/load-material-order-repository";

export class MaterialOrderPostgresqlRepository
  implements
    CreateMaterialOrderRepository,
    ListMaterialOrderRepository,
    EditMaterialOrderRepository,
    LoadMaterialOrderRepository
{
  async create(
    materialOrder: CreateMaterialOrderModel
  ): Promise<MaterialOrderModel> {
    // Validate order
    const order = await prisma.order.findUnique({
      where: { id: materialOrder.orderId },
    });
    if (!order) {
      throw new Error("Invalid orderId");
    }

    // Validate material
    const material = await prisma.material.findUnique({
      where: { id: materialOrder.materialId },
    });
    if (!material) {
      throw new Error("Invalid materialId");
    }

    // Validate warehouse if provided
    if (materialOrder.warehouseId) {
      const warehouse = await prisma.warehouse.findUnique({
        where: { id: materialOrder.warehouseId },
      });
      if (!warehouse) {
        throw new Error("Invalid warehouseId");
      }
    }

    // Ensure material belongs to same contract as order
    if (material.contractId !== order.contractId) {
      throw new Error(
        "Material does not belong to the same contract as the order"
      );
    }

    // Ensure warehouse belongs to same contract as order (if provided)
    if (materialOrder.warehouseId) {
      const warehouse = await prisma.warehouse.findUnique({
        where: { id: materialOrder.warehouseId },
      });
      if (warehouse && warehouse.contractId !== order.contractId) {
        throw new Error(
          "Warehouse does not belong to the same contract as the order"
        );
      }
    }

    const result = await prisma.materialOrder.create({
      data: {
        quantity: materialOrder.quantity,
        orderId: materialOrder.orderId,
        materialId: materialOrder.materialId,
        warehouseId: materialOrder.warehouseId ?? null,
      },
    });

    return {
      id: result.id,
      quantity: result.quantity.toNumber(),
      orderId: result.orderId,
      materialId: result.materialId,
      warehouseId: result.warehouseId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }

  async list(
    orderId?: string,
    isRoot?: boolean,
    contractId?: string
  ): Promise<MaterialOrderWithRelations[]> {
    const whereClause: any = {};
    
    if (orderId) {
      whereClause.orderId = orderId;
    }
    
    if (!isRoot && contractId) {
      whereClause.order = {
        contractId: contractId,
      };
    }
    
    const result = await prisma.materialOrder.findMany({
      where: whereClause,
      include: {
        order: {
          select: {
            contractId: true,
            number: true,
            contract: {
              select: {
                number: true,
                contractor: true,
              },
            },
          },
        },
        material: {
          select: {
            name: true,
            unit: true,
          },
        },
        warehouse: {
          select: {
            name: true,
            address: true,
          },
        },
      },
    });
    return result.map((item) => ({
      id: item.id,
      quantity: item.quantity.toNumber(),
      orderId: item.orderId,
      materialId: item.materialId,
      warehouseId: item.warehouseId,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      order: {
        contractId: item.order.contractId,
        number: item.order.number,
        contract: {
          number: item.order.contract.number,
          contractor: item.order.contract.contractor,
        },
      },
      material: {
        name: item.material.name,
        unit: item.material.unit,
      },
      warehouse: item.warehouse
        ? {
            name: item.warehouse.name,
            address: item.warehouse.address,
          }
        : null,
    }));
  }

  async edit(
    materialOrderData: MaterialOrderModel
  ): Promise<MaterialOrderModel> {
    if (!materialOrderData.id) {
      throw new Error("MaterialOrder ID is required");
    }

    // Verify if materialOrder exists
    const existingMaterialOrder = await prisma.materialOrder.findUnique({
      where: { id: materialOrderData.id },
      include: {
        order: true,
      },
    });
    if (!existingMaterialOrder) {
      throw new Error("MaterialOrder not found");
    }

    // Validate material if changed
    if (materialOrderData.materialId !== existingMaterialOrder.materialId) {
      const material = await prisma.material.findUnique({
        where: { id: materialOrderData.materialId },
      });
      if (!material) {
        throw new Error("Invalid materialId");
      }
      // Ensure material belongs to same contract as order
      if (material.contractId !== existingMaterialOrder.order.contractId) {
        throw new Error(
          "Material does not belong to the same contract as the order"
        );
      }
    }

    // Validate warehouse if provided and changed
    if (
      materialOrderData.warehouseId !== existingMaterialOrder.warehouseId &&
      materialOrderData.warehouseId
    ) {
      const warehouse = await prisma.warehouse.findUnique({
        where: { id: materialOrderData.warehouseId },
      });
      if (!warehouse) {
        throw new Error("Invalid warehouseId");
      }
      // Ensure warehouse belongs to same contract as order
      if (warehouse.contractId !== existingMaterialOrder.order.contractId) {
        throw new Error(
          "Warehouse does not belong to the same contract as the order"
        );
      }
    }

    // Validate orderId cannot be changed
    if (materialOrderData.orderId !== existingMaterialOrder.orderId) {
      throw new Error("OrderId cannot be changed");
    }

    // Prepare update data
    const dataToUpdate: any = {
      quantity: materialOrderData.quantity,
      materialId: materialOrderData.materialId,
    };

    if (materialOrderData.warehouseId !== undefined) {
      dataToUpdate.warehouseId = materialOrderData.warehouseId;
    }

    try {
      const result = await prisma.materialOrder.update({
        where: { id: materialOrderData.id },
        data: dataToUpdate,
      });

      return {
        id: result.id,
        quantity: result.quantity.toNumber(),
        orderId: result.orderId,
        materialId: result.materialId,
        warehouseId: result.warehouseId,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      };
    } catch (error: any) {
      console.error("Erro no Prisma ao atualizar materialOrder:", error);
      console.error("Dados sendo atualizados:", dataToUpdate);
      throw new Error(
        `Erro ao atualizar materialOrder: ${error.message || String(error)}`
      );
    }
  }

  async load(id: string): Promise<MaterialOrderModel | null> {
    const result = await prisma.materialOrder.findUnique({
      where: { id },
    });
    if (!result) {
      return null;
    }
    return {
      id: result.id,
      quantity: result.quantity.toNumber(),
      orderId: result.orderId,
      materialId: result.materialId,
      warehouseId: result.warehouseId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    };
  }
}

