import { type ContractModel } from "../../../../domain/models/contract";

export interface EditContractRepository {
  edit(contractData: ContractModel): Promise<ContractModel>;
}
