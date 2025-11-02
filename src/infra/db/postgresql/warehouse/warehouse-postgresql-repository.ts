import { prisma } from "../helpers/prisma-client";
import { type WarehouseModel } from "../../../../domain/models/warehouse";
import { type CreateWarehouseModel } from "../../../../domain/usecases/create-warehouse";
import { type CreateWarehouseRepository } from "../../../../data/protocols/db/warehouse/create-warehouse-repository";
import { type ListWarehouseRepository } from "../../../../data/protocols/db/warehouse/list-warehouse-repository";
import { type EditWarehouseRepository } from "../../../../data/protocols/db/warehouse/edit-warehouse-repository";
import { type LoadWarehouseRepository } from "../../../../data/protocols/db/warehouse/load-warehouse-repository";

export class WarehousePostgresqlRepository
  implements
    CreateWarehouseRepository,
    ListWarehouseRepository,
    EditWarehouseRepository,
    LoadWarehouseRepository
{
  async create(warehouse: CreateWarehouseModel): Promise<WarehouseModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({
        where: { id: warehouse.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }

    // Check if warehouse name already exists for this contract
    if (
      (await prisma.warehouse.findFirst({
        where: { name: warehouse.name, contractId: warehouse.contractId },
      })) != null
    ) {
      throw new Error("Warehouse name already in use for this contract");
    }

    const result = await prisma.warehouse.create({
      data: {
        name: warehouse.name,
        contractId: warehouse.contractId,
        address: warehouse.address ?? null,
      },
    });

    return result;
  }

  async list(contractId?: string): Promise<WarehouseModel[]> {
    const whereClause = contractId ? { contractId } : {};
    const result = await prisma.warehouse.findMany({
      where: whereClause,
      include: {
        contract: {
          select: {
            id: true,
            number: true,
            contractor: true,
          },
        },
      },
    });
    return result;
  }

  async load(id: string): Promise<WarehouseModel | null> {
    const result = await prisma.warehouse.findUnique({
      where: { id },
      include: {
        contract: {
          select: {
            id: true,
            number: true,
            contractor: true,
          },
        },
      },
    });
    return result;
  }

  async edit(warehouseData: WarehouseModel): Promise<WarehouseModel> {
    if (!warehouseData.id) {
      throw new Error("Warehouse ID is required");
    }

    // Verify if warehouse exists and get current contractId (cannot be changed)
    const existingWarehouse = await prisma.warehouse.findUnique({
      where: { id: warehouseData.id },
    });
    if (!existingWarehouse) {
      throw new Error("Warehouse not found");
    }

    // Use existing warehouse contractId to validate uniqueness (contractId cannot be changed)
    const contractId = existingWarehouse.contractId;

    // Validate uniqueness of name per contract (using existing warehouse contractId)
    const existingWithSameName = await prisma.warehouse.findFirst({
      where: {
        name: warehouseData.name,
        contractId: contractId,
        NOT: { id: warehouseData.id },
      },
    });
    if (existingWithSameName) {
      throw new Error("Warehouse name already in use for this contract");
    }

    // Prepare update data - contractId cannot be updated directly (it's a relation in Prisma)
    // Only name and address can be updated
    const dataToUpdate: any = {
      name: warehouseData.name,
    };

    if (warehouseData.address !== undefined) {
      dataToUpdate.address = warehouseData.address;
    }

    try {
      const result = await prisma.warehouse.update({
        where: { id: warehouseData.id },
        data: dataToUpdate,
      });

      return {
        id: result.id,
        name: result.name,
        address: result.address,
        contractId: result.contractId,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      };
    } catch (error: any) {
      console.error("Erro no Prisma ao atualizar warehouse:", error);
      console.error("Dados sendo atualizados:", dataToUpdate);
      throw new Error(
        `Erro ao atualizar warehouse: ${error.message || String(error)}`
      );
    }
  }
}
