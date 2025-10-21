import { type BusinessPartnerModel } from "../../../../domain/models/business-partner";

export interface ListBusinessPartnerRepository {
  list(contractId?: string): Promise<BusinessPartnerModel[]>;
  listWithSkip(skip: number, contractId?: string): Promise<BusinessPartnerModel[]>;
  count(contractId?: string): Promise<number>;
}
