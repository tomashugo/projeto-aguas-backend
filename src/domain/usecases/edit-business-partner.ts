import { type BusinessPartnerModel } from "../models/business-partner";

export interface EditBusinessPartner {
  edit(
    businessPartnerData: BusinessPartnerModel
  ): Promise<BusinessPartnerModel>;
}
