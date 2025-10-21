import { type BusinessPartnerModel } from "../../../domain/models/business-partner";
import { type ListBusinessPartner } from "../../../domain/usecases/list-business-partner";
import { type ListBusinessPartnerRepository } from "../../protocols/db/business-partner/list-business-partner-repository";

export class DbListBusinessPartner implements ListBusinessPartner {
  constructor(
    private readonly listBusinessPartnerRepository: ListBusinessPartnerRepository
  ) {}

  async list(): Promise<BusinessPartnerModel[]> {
    const businessPartners = await this.listBusinessPartnerRepository.list();
    return businessPartners;
  }

  async listWithSkip(skip: number): Promise<BusinessPartnerModel[]> {
    const businessPartners =
      await this.listBusinessPartnerRepository.listWithSkip(skip);
    return businessPartners;
  }

  async count(): Promise<number> {
    const total = await this.listBusinessPartnerRepository.count();
    return total;
  }
}
