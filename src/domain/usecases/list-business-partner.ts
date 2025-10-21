import { type BusinessPartnerModel } from "../models/business-partner";

export interface ListBusinessPartner {
  list(contractId?: string): Promise<BusinessPartnerModel[]>;
  listWithSkip(skip: number, contractId?: string): Promise<BusinessPartnerModel[]>;
  count(contractId?: string): Promise<number>;
}
