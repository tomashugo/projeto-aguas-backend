import { type BusinessPartnerModel } from "../../../../domain/models/business-partner";

export interface LoadBusinessPartnerRepository {
  load(id: string): Promise<BusinessPartnerModel | null>;
}
