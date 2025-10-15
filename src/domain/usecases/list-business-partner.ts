import { type BusinessPartnerModel } from "../models/business-partner";

export interface ListBusinessPartner {
  list(): Promise<BusinessPartnerModel[]>;
}
