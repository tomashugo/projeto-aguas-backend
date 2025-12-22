import { CreateBaseRepository } from "../../../../data/protocols/db/base/create-base-repository";
import { ListBaseRepository } from "../../../../data/protocols/db/base/list-base-repository";
import { LoadBaseRepository } from "../../../../data/protocols/db/base/load-base-repository";
import { EditBaseRepository } from "../../../../data/protocols/db/base/edit-base-repository";
import { DeleteBaseRepository } from "../../../../data/protocols/db/base/delete-base-repository";
import { BaseModel } from "../../../../domain/models/contract";
import { CreateBaseModel } from "../../../../domain/usecases/create-base";
import { prisma } from "../helpers/prisma-client";

export class BasePostgresqlRepository
  implements
    CreateBaseRepository,
    ListBaseRepository,
    LoadBaseRepository,
    EditBaseRepository,
    DeleteBaseRepository
{
  async create(baseData: CreateBaseModel): Promise<BaseModel> {
    // Validate contract exists
    const contract = await prisma.contract.findUnique({
      where: { id: baseData.contractId },
    });

    if (!contract) {
      throw new Error("Contract not found");
    }

    return await prisma.base.create({
      data: {
        name: baseData.name,
        street: baseData.street ?? null,
        number: baseData.number ?? null,
        complement: baseData.complement ?? null,
        zipCode: baseData.zipCode ?? null,
        neighborhood: baseData.neighborhood ?? null,
        city: baseData.city ?? null,
        state: baseData.state ?? null,
        latitude: baseData.latitude ?? null,
        longitude: baseData.longitude ?? null,
        contractId: baseData.contractId,
      },
    });
  }

  async list(contractId?: string): Promise<BaseModel[]> {
    const whereClause = contractId ? { contractId } : {};
    console.log("BasePostgresqlRepository.list - contractId:", contractId, "whereClause:", whereClause);
    try {
      const result = await prisma.base.findMany({
        where: whereClause,
        orderBy: {
          createdAt: "desc",
        },
      });
      console.log("BasePostgresqlRepository.list - result count:", result.length);
      return result;
    } catch (error) {
      console.error("BasePostgresqlRepository.list - error:", error);
      throw error;
    }
  }

  async load(id: string): Promise<BaseModel | null> {
    return await prisma.base.findUnique({
      where: { id },
    });
  }

  async edit(baseData: BaseModel): Promise<BaseModel> {
    if (!baseData.id) {
      throw new Error("Base ID is required for editing");
    }

    // Validate contract exists if contractId is provided
    if (baseData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: baseData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = baseData;
    // Filter out null values to avoid Prisma type issues
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );

    return await prisma.base.update({
      where: { id },
      data: filteredData,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.base.delete({
      where: { id },
    });
  }
}

