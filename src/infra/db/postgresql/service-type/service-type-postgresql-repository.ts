import { prisma } from "../helpers/prisma-client";
import { type ServiceTypeModel } from "../../../../domain/models/service-type";
import { type CreateServiceTypeModel } from "../../../../domain/usecases/create-service-type";
import { type CreateServiceTypeRepository } from "../../../../data/protocols/db/service-type/create-service-type-repository";
import { type ListServiceTypeRepository } from "../../../../data/protocols/db/service-type/list-service-type-repository";
import { type LoadServiceTypeRepository } from "../../../../data/protocols/db/service-type/load-service-type-repository";
import { type LoadServiceTypeByNameRepository } from "../../../../data/protocols/db/service-type/load-service-type-by-name-repository";
import { type EditServiceTypeRepository } from "../../../../data/protocols/db/service-type/edit-service-type-repository";

export class ServiceTypePostgresqlRepository
  implements
    CreateServiceTypeRepository,
    ListServiceTypeRepository,
    LoadServiceTypeRepository,
    LoadServiceTypeByNameRepository,
    EditServiceTypeRepository
{
  async create(serviceType: CreateServiceTypeModel): Promise<ServiceTypeModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({
        where: { id: serviceType.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }

    // Validate optional skill if provided
    if (serviceType.skillId) {
      const skill = await prisma.skill.findUnique({
        where: { id: serviceType.skillId },
      });
      if (!skill) {
        throw new Error("Invalid skillId");
      }
      // Ensure skill belongs to same contract
      if (skill.contractId !== serviceType.contractId) {
        throw new Error("Skill does not belong to the provided contract");
      }
    }

    const result = await prisma.serviceType.create({
      data: {
        name: serviceType.name,
        estimatedTimeMin: serviceType.estimatedTimeMin ?? null,
        estimatedCost: serviceType.estimatedCost ?? null,
        estimatedMaterial: serviceType.estimatedMaterial ?? null,
        estimatedReturnSuccess: serviceType.estimatedReturnSuccess ?? null,
        estimatedReturnFailure: serviceType.estimatedReturnFailure ?? null,
        priority: serviceType.priority ?? 0,
        contractId: serviceType.contractId,
        skillId: serviceType.skillId ?? null,
      },
    });

    return {
      ...result,
      estimatedCost: result.estimatedCost ? Number(result.estimatedCost) : null,
      estimatedReturnSuccess: result.estimatedReturnSuccess
        ? Number(result.estimatedReturnSuccess)
        : null,
      estimatedReturnFailure: result.estimatedReturnFailure
        ? Number(result.estimatedReturnFailure)
        : null,
    };
  }

  async list(contractId?: string): Promise<ServiceTypeModel[]> {
    const whereClause = contractId ? { contractId } : {};
    const result = await prisma.serviceType.findMany({
      where: whereClause,
      include: {
        contract: { select: { contractor: true, number: true } },
        skill: { select: { name: true } },
      },
    });

    return result.map((item) => ({
      ...item,
      estimatedCost: item.estimatedCost ? Number(item.estimatedCost) : null,
      estimatedReturnSuccess: item.estimatedReturnSuccess
        ? Number(item.estimatedReturnSuccess)
        : null,
      estimatedReturnFailure: item.estimatedReturnFailure
        ? Number(item.estimatedReturnFailure)
        : null,
    }));
  }

  async load(id: string): Promise<ServiceTypeModel | null> {
    const result = await prisma.serviceType.findUnique({
      where: { id },
      include: {
        contract: { select: { contractor: true, number: true } },
        skill: { select: { name: true } },
      },
    });

    if (!result) return null;

    return {
      ...result,
      estimatedCost: result.estimatedCost ? Number(result.estimatedCost) : null,
      estimatedReturnSuccess: result.estimatedReturnSuccess
        ? Number(result.estimatedReturnSuccess)
        : null,
      estimatedReturnFailure: result.estimatedReturnFailure
        ? Number(result.estimatedReturnFailure)
        : null,
    };
  }

  async loadByNameAndContractId(
    name: string,
    contractId: string
  ): Promise<ServiceTypeModel | null> {
    const result = await prisma.serviceType.findFirst({
      where: {
        name,
        contractId,
      },
      include: {
        contract: { select: { contractor: true, number: true } },
        skill: { select: { name: true } },
      },
    });

    if (!result) return null;

    return {
      ...result,
      estimatedCost: result.estimatedCost ? Number(result.estimatedCost) : null,
      estimatedReturnSuccess: result.estimatedReturnSuccess
        ? Number(result.estimatedReturnSuccess)
        : null,
      estimatedReturnFailure: result.estimatedReturnFailure
        ? Number(result.estimatedReturnFailure)
        : null,
    };
  }

  async edit(serviceTypeData: ServiceTypeModel): Promise<ServiceTypeModel> {
    if (!serviceTypeData.id) {
      throw new Error("ServiceType ID is required");
    }

    // Validate contract if changed
    if (serviceTypeData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: serviceTypeData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    // Validate skill if provided
    if (serviceTypeData.skillId) {
      const skill = await prisma.skill.findUnique({
        where: { id: serviceTypeData.skillId },
      });
      if (!skill) {
        throw new Error("Skill not found");
      }
      // Ensure skill belongs to same contract
      if (
        serviceTypeData.contractId &&
        skill.contractId !== serviceTypeData.contractId
      ) {
        throw new Error("Skill does not belong to the provided contract");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = serviceTypeData;
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );

    const result = await prisma.serviceType.update({
      where: { id },
      data: filteredData,
    });

    return {
      ...result,
      estimatedCost: result.estimatedCost ? Number(result.estimatedCost) : null,
      estimatedReturnSuccess: result.estimatedReturnSuccess
        ? Number(result.estimatedReturnSuccess)
        : null,
      estimatedReturnFailure: result.estimatedReturnFailure
        ? Number(result.estimatedReturnFailure)
        : null,
    };
  }
}
