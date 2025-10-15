import { CreateBusinessPartnerRepository } from "../../../../data/protocols/db/business-partner/create-business-partner-repository";
import { LoadBusinessPartnerRepository } from "../../../../data/protocols/db/business-partner/load-business-partner-repository";
import { BusinessPartnerModel } from "../../../../domain/models/business-partner";
import { CreateBusinessPartnerModel } from "../../../../domain/usecases/create-business-partner";
import { prisma } from "../helpers/prisma-client";

export class BusinessPartnerPostgresqlRepository
  implements CreateBusinessPartnerRepository, LoadBusinessPartnerRepository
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
}
