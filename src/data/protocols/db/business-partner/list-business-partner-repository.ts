import { type BusinessPartnerModel } from "../../../../domain/models/business-partner";

export interface ListBusinessPartnerRepository {
  list(): Promise<BusinessPartnerModel[]>;
  listWithSkip(skip: number): Promise<BusinessPartnerModel[]>;
  count(): Promise<number>;
}
