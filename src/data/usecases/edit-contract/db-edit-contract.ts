import { type ContractModel } from "../../../domain/models/contract";
import { type EditContract } from "../../../domain/usecases/edit-contract";
import { type EditContractRepository } from "../../protocols/db/contract/edit-contract-repository";

export class DbEditContract implements EditContract {
  constructor(
    private readonly editContractRepository: EditContractRepository
  ) {}

  async edit(contractData: ContractModel): Promise<ContractModel> {
    const contract = await this.editContractRepository.edit(contractData);
    return contract;
  }
}
