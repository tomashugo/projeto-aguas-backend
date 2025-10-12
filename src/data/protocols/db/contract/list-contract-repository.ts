import { ContractModel } from "../../../../domain/models/contract";

export interface ListContractRepository {
  list(): Promise<ContractModel[]>;
}
