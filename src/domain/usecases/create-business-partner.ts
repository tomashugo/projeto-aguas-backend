import { type BusinessPartnerModel } from "../models/business-partner";

export interface CreateBusinessPartnerModel {
  name: string;
  cpf?: string;
  cnpj?: string;
  birthDate?: Date;
  address?: string;
  cep?: string;
  email?: string;
  phone?: string;
  contractId: string;
}

export interface CreateBusinessPartner {
  create(
    businessPartner: CreateBusinessPartnerModel
  ): Promise<BusinessPartnerModel>;
}
