import { ContractModel } from "../../../domain/models/contract";
import { ListContract } from "../../../domain/usecases/list-contract";
import { ListContractRepository } from "../../protocols/db/contract/list-contract-repository";

export class DbListContract implements ListContract {
  constructor(
    private readonly listContractRepository: ListContractRepository
  ) {}

  async list(): Promise<ContractModel[]> {
    const contracts = await this.listContractRepository.list();
    return contracts;
  }
}
