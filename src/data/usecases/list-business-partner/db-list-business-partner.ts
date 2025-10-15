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
}
