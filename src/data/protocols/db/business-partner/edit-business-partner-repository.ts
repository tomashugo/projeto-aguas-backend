import { type BusinessPartnerModel } from "../../../../domain/models/business-partner";

export interface EditBusinessPartnerRepository {
  edit(
    businessPartnerData: BusinessPartnerModel
  ): Promise<BusinessPartnerModel>;
}
