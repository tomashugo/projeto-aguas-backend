import { type BusinessPartnerModel } from "../models/business-partner";

export interface LoadBusinessPartnerByNameAndContractId {
  load(name: string, contractId: string): Promise<BusinessPartnerModel | null>;
}
