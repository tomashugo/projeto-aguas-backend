import { type BusinessPartnerModel } from "../models/business-partner";

export interface LoadBusinessPartner {
  load(id: string): Promise<BusinessPartnerModel | null>;
}
