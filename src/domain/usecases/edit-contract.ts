import { type ContractModel } from "../models/contract";

export interface EditContract {
  edit(contractData: ContractModel): Promise<ContractModel>;
}
