import { type BusinessPartnerModel } from "../../../../domain/models/business-partner";
import { type CreateBusinessPartnerModel } from "../../../../domain/usecases/create-business-partner";

export interface CreateBusinessPartnerRepository {
  create(
    businessPartnerData: CreateBusinessPartnerModel
  ): Promise<BusinessPartnerModel>;
}
