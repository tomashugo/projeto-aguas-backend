import { prisma } from "../helpers/prisma-client";
import { type StatusModel } from "../../../../domain/models/status";
import { type CreateStatusModel } from "../../../../domain/usecases/create-status";
import { type CreateStatusRepository } from "../../../../data/protocols/db/status/create-status-repository";
import { type ListStatusRepository } from "../../../../data/protocols/db/status/list-status-repository";
import { type LoadStatusRepository } from "../../../../data/protocols/db/status/load-status-repository";
import { type EditStatusRepository } from "../../../../data/protocols/db/status/edit-status-repository";

export class StatusPostgresqlRepository
  implements
    CreateStatusRepository,
    ListStatusRepository,
    LoadStatusRepository,
    EditStatusRepository
{
  async create(status: CreateStatusModel): Promise<StatusModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({
        where: { id: status.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }

    return await prisma.status.create({
      data: {
        name: status.name,
        contractId: status.contractId,
      },
    });
  }

  async list(): Promise<StatusModel[]> {
    return await prisma.status.findMany({
      include: {
        contract: { select: { contractor: true, number: true } },
      },
    });
  }

  async load(id: string): Promise<StatusModel | null> {
    return await prisma.status.findUnique({
      where: { id },
      include: {
        contract: { select: { contractor: true, number: true } },
      },
    });
  }

  async edit(statusData: StatusModel): Promise<StatusModel> {
    if (!statusData.id) {
      throw new Error("Status ID is required");
    }

    // Validate contract if changed
    if (statusData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: statusData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = statusData;
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return await prisma.status.update({
      where: { id },
      data: filteredData,
    });
  }
}
