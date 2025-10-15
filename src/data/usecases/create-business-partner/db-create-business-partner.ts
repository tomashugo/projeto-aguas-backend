import { type BusinessPartnerModel } from "../../../domain/models/business-partner";
import {
  type CreateBusinessPartner,
  type CreateBusinessPartnerModel,
} from "../../../domain/usecases/create-business-partner";
import { type CreateBusinessPartnerRepository } from "../../protocols/db/business-partner/create-business-partner-repository";
import { z } from "zod";

export class DbCreateBusinessPartner implements CreateBusinessPartner {
  constructor(
    private readonly createBusinessPartnerRepository: CreateBusinessPartnerRepository
  ) {}

  async create(
    businessPartnerData: CreateBusinessPartnerModel
  ): Promise<BusinessPartnerModel> {
    const CreateBusinessPartnerSchema = z.object({
      name: z.string(),
      cpf: z.string().optional(),
      cnpj: z.string().optional(),
      birthDate: z.coerce.date().optional(),
      address: z.string().optional(),
      cep: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      contractId: z.string(),
    });

    try {
      CreateBusinessPartnerSchema.parse(businessPartnerData);
    } catch (err) {
      console.log(err);
      throw new Error("Invalid business partner data");
    }

    const businessPartner = await this.createBusinessPartnerRepository.create(
      Object.assign({}, businessPartnerData)
    );
    return businessPartner;
  }
}
