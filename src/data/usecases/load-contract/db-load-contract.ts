import { type ContractModel } from "../../../domain/models/contract";
import { type LoadContract } from "../../../domain/usecases/load-contract";
import { type LoadContractRepository } from "../../protocols/db/contract/load-contract-repository";

export class DbLoadContract implements LoadContract {
  constructor(
    private readonly loadContractRepository: LoadContractRepository
  ) {}

  async load(id: string): Promise<ContractModel | null> {
    const contract = await this.loadContractRepository.load(id);
    return contract;
  }
}
