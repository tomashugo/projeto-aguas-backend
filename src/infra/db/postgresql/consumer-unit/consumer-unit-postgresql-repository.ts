import { prisma } from "../helpers/prisma-client";
import { type ConsumerUnitModel } from "../../../../domain/models/consumer-unit";
import { type CreateConsumerUnitModel } from "../../../../domain/usecases/create-consumer-unit";
import { type CreateConsumerUnitRepository } from "../../../../data/protocols/db/consumer-unit/create-consumer-unit-repository";
import { type ListConsumerUnitRepository } from "../../../../data/protocols/db/consumer-unit/list-consumer-unit-repository";
import { type LoadConsumerUnitRepository } from "../../../../data/protocols/db/consumer-unit/load-consumer-unit-repository";
import { type EditConsumerUnitRepository } from "../../../../data/protocols/db/consumer-unit/edit-consumer-unit-repository";
import { type LoadConsumerUnitByInstallationAndContractIdRepository } from "../../../../data/protocols/db/consumer-unit/load-consumer-unit-by-installation-and-contract-id-repository";

export class ConsumerUnitPostgresqlRepository
  implements
    CreateConsumerUnitRepository,
    ListConsumerUnitRepository,
    LoadConsumerUnitRepository,
    EditConsumerUnitRepository,
    LoadConsumerUnitByInstallationAndContractIdRepository
{
  async create(
    consumerUnit: CreateConsumerUnitModel
  ): Promise<ConsumerUnitModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({
        where: { id: consumerUnit.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }

    // Validate optional partner if provided
    if (consumerUnit.partnerId) {
      const partner = await prisma.businessPartner.findUnique({
        where: { id: consumerUnit.partnerId },
      });
      if (!partner) {
        throw new Error("Invalid partnerId");
      }
    }

    // Check unique constraint: installation per contract
    const existing = await prisma.consumerUnit.findFirst({
      where: {
        installation: consumerUnit.installation,
        contractId: consumerUnit.contractId,
      },
    });
    if (existing) {
      throw new Error("Installation already exists for this contract");
    }

    return await prisma.consumerUnit.create({
      data: {
        installation: consumerUnit.installation,
        address: consumerUnit.address ?? null,
        cep: consumerUnit.cep ?? null,
        latitude: consumerUnit.latitude ?? null,
        longitude: consumerUnit.longitude ?? null,
        meter: consumerUnit.meter ?? null,
        contractId: consumerUnit.contractId,
        partnerId: consumerUnit.partnerId ?? null,
      },
    }) as unknown as ConsumerUnitModel;
  }

  async list(contractId?: string): Promise<ConsumerUnitModel[]> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.consumerUnit.findMany({
      where: whereClause,
      include: {
        contract: { select: { contractor: true, number: true } },
        partner: { select: { name: true } },
      },
    }) as unknown as ConsumerUnitModel[];
  }

  async listWithSkip(
    skip: number,
    contractId?: string
  ): Promise<ConsumerUnitModel[]> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.consumerUnit.findMany({
      where: whereClause,
      skip: skip,
      take: 20, // Limite padrão do sistema
      include: {
        contract: { select: { contractor: true, number: true } },
        partner: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" }, // Ordenação consistente
    }) as unknown as ConsumerUnitModel[];
  }

  async count(contractId?: string): Promise<number> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.consumerUnit.count({ where: whereClause });
  }

  async load(id: string): Promise<ConsumerUnitModel | null> {
    return await prisma.consumerUnit.findUnique({
      where: { id },
      include: {
        contract: { select: { contractor: true, number: true } },
        partner: { select: { name: true } },
      },
    }) as unknown as ConsumerUnitModel | null;
  }

  async edit(consumerUnitData: ConsumerUnitModel): Promise<ConsumerUnitModel> {
    if (!consumerUnitData.id) {
      throw new Error("ConsumerUnit ID is required");
    }

    // Validate contract if changed
    if (consumerUnitData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: consumerUnitData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    // Validate partner if provided
    if (consumerUnitData.partnerId) {
      const partner = await prisma.businessPartner.findUnique({
        where: { id: consumerUnitData.partnerId },
      });
      if (!partner) {
        throw new Error("Partner not found");
      }
    }

    // Enforce unique constraint: installation per contract when updating
    const existing = await prisma.consumerUnit.findFirst({
      where: {
        installation: consumerUnitData.installation,
        contractId: consumerUnitData.contractId,
        NOT: { id: consumerUnitData.id },
      },
    });
    if (existing) {
      throw new Error("Installation already exists for this contract");
    }

    const { id, createdAt, updatedAt, ...updateData } = consumerUnitData;
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null && value !== undefined)
    );
    return await prisma.consumerUnit.update({
      where: { id },
      data: filteredData,
    }) as unknown as ConsumerUnitModel;
  }

  async loadByInstallationAndContractId(
    installation: string,
    contractId: string
  ): Promise<ConsumerUnitModel | null> {
    return await prisma.consumerUnit.findFirst({
      where: {
        installation,
        contractId,
      },
      include: {
        contract: { select: { contractor: true, number: true } },
        partner: { select: { name: true } },
      },
    }) as unknown as ConsumerUnitModel | null;
  }
}
