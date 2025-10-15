import { type BusinessPartnerModel } from "../../../domain/models/business-partner";
import { type EditBusinessPartner } from "../../../domain/usecases/edit-business-partner";
import { type EditBusinessPartnerRepository } from "../../protocols/db/business-partner/edit-business-partner-repository";

export class DbEditBusinessPartner implements EditBusinessPartner {
  constructor(
    private readonly editBusinessPartnerRepository: EditBusinessPartnerRepository
  ) {}

  async edit(
    businessPartnerData: BusinessPartnerModel
  ): Promise<BusinessPartnerModel> {
    const businessPartner = await this.editBusinessPartnerRepository.edit(
      businessPartnerData
    );
    return businessPartner;
  }
}
