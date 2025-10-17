import { type BusinessPartnerModel } from "../../../domain/models/business-partner";
import { type LoadBusinessPartnerByNameAndContractId } from "../../../domain/usecases/load-business-partner-by-name-and-contract-id";
import { type LoadBusinessPartnerByNameAndContractIdRepository } from "../../protocols/db/business-partner/load-business-partner-by-name-and-contract-id-repository";

export class DbLoadBusinessPartnerByNameAndContractId
  implements LoadBusinessPartnerByNameAndContractId
{
  constructor(
    private readonly loadBusinessPartnerByNameAndContractIdRepository: LoadBusinessPartnerByNameAndContractIdRepository
  ) {}

  async load(
    name: string,
    contractId: string
  ): Promise<BusinessPartnerModel | null> {
    return await this.loadBusinessPartnerByNameAndContractIdRepository.loadByNameAndContractId(
      name,
      contractId
    );
  }
}
