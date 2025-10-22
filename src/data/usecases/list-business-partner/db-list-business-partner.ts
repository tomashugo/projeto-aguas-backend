import { type BusinessPartnerModel } from "../../../domain/models/business-partner";
import { type ListBusinessPartner } from "../../../domain/usecases/list-business-partner";
import { type ListBusinessPartnerRepository } from "../../protocols/db/business-partner/list-business-partner-repository";

export class DbListBusinessPartner implements ListBusinessPartner {
  constructor(
    private readonly listBusinessPartnerRepository: ListBusinessPartnerRepository
  ) {}

  async list(contractId?: string): Promise<BusinessPartnerModel[]> {
    const businessPartners = await this.listBusinessPartnerRepository.list(
      contractId
    );
    return businessPartners;
  }

  async listWithSkip(
    skip: number,
    contractId?: string
  ): Promise<BusinessPartnerModel[]> {
    const businessPartners =
      await this.listBusinessPartnerRepository.listWithSkip(skip, contractId);
    return businessPartners;
  }

  async count(contractId?: string): Promise<number> {
    const total = await this.listBusinessPartnerRepository.count(contractId);
    return total;
  }
}
