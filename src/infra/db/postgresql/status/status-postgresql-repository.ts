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
    return await prisma.status.create({
      data: {
        name: status.name,
      },
    });
  }

  async list(): Promise<StatusModel[]> {
    return await prisma.status.findMany();
  }

  async load(id: string): Promise<StatusModel | null> {
    return await prisma.status.findUnique({
      where: { id },
    });
  }

  async edit(statusData: StatusModel): Promise<StatusModel> {
    if (!statusData.id) {
      throw new Error("Status ID is required");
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
