import { type BusinessPartnerModel } from "../../../domain/models/business-partner";
import { type LoadBusinessPartner } from "../../../domain/usecases/load-business-partner";
import { type LoadBusinessPartnerRepository } from "../../protocols/db/business-partner/load-business-partner-repository";

export class DbLoadBusinessPartner implements LoadBusinessPartner {
  constructor(
    private readonly loadBusinessPartnerRepository: LoadBusinessPartnerRepository
  ) {}

  async load(id: string): Promise<BusinessPartnerModel | null> {
    const businessPartner = await this.loadBusinessPartnerRepository.load(id);
    return businessPartner;
  }
}
