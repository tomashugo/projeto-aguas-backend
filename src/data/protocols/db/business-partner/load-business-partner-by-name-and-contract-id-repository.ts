import { type BusinessPartnerModel } from "../../../../domain/models/business-partner";

export interface LoadBusinessPartnerByNameAndContractIdRepository {
  loadByNameAndContractId(
    name: string,
    contractId: string
  ): Promise<BusinessPartnerModel | null>;
}
