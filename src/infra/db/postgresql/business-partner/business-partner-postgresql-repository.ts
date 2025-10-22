import { CreateBusinessPartnerRepository } from "../../../../data/protocols/db/business-partner/create-business-partner-repository";
import { LoadBusinessPartnerRepository } from "../../../../data/protocols/db/business-partner/load-business-partner-repository";
import { EditBusinessPartnerRepository } from "../../../../data/protocols/db/business-partner/edit-business-partner-repository";
import { ListBusinessPartnerRepository } from "../../../../data/protocols/db/business-partner/list-business-partner-repository";
import { LoadBusinessPartnerByNameAndContractIdRepository } from "../../../../data/protocols/db/business-partner/load-business-partner-by-name-and-contract-id-repository";
import { BusinessPartnerModel } from "../../../../domain/models/business-partner";
import { CreateBusinessPartnerModel } from "../../../../domain/usecases/create-business-partner";
import { prisma } from "../helpers/prisma-client";

export class BusinessPartnerPostgresqlRepository
  implements
    CreateBusinessPartnerRepository,
    LoadBusinessPartnerRepository,
    EditBusinessPartnerRepository,
    ListBusinessPartnerRepository,
    LoadBusinessPartnerByNameAndContractIdRepository
{
  async create(
    businessPartnerData: CreateBusinessPartnerModel
  ): Promise<BusinessPartnerModel> {
    if (
      (await prisma.contract.findFirst({
        where: { id: businessPartnerData.contractId },
      })) == null
    ) {
      throw new Error("Invalid contractId");
    }
    return await prisma.businessPartner.create({ data: businessPartnerData });
  }

  async load(id: string): Promise<BusinessPartnerModel | null> {
    return await prisma.businessPartner.findUnique({
      where: { id },
      include: {
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
  }

  async edit(
    businessPartnerData: BusinessPartnerModel
  ): Promise<BusinessPartnerModel> {
    if (!businessPartnerData.id) {
      throw new Error("Business Partner ID is required for editing");
    }

    // Check if contract exists if contractId is provided
    if (businessPartnerData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: businessPartnerData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = businessPartnerData;
    // Filter out null values to avoid Prisma type issues
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return await prisma.businessPartner.update({
      where: { id },
      data: filteredData,
    });
  }

  async list(contractId?: string): Promise<BusinessPartnerModel[]> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.businessPartner.findMany({
      where: whereClause,
      include: {
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
  }

  async listWithSkip(
    skip: number,
    contractId?: string
  ): Promise<BusinessPartnerModel[]> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.businessPartner.findMany({
      where: whereClause,
      skip: skip,
      take: 20, // Limite padrão do sistema
      include: {
        contract: {
          select: { contractor: true, number: true },
        },
      },
      orderBy: { createdAt: "desc" }, // Ordenação consistente
    });
  }

  async count(contractId?: string): Promise<number> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.businessPartner.count({ where: whereClause });
  }

  async loadByNameAndContractId(
    name: string,
    contractId: string
  ): Promise<BusinessPartnerModel | null> {
    return await prisma.businessPartner.findFirst({
      where: {
        name: name,
        contractId: contractId,
      },
      include: {
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
  }
}
