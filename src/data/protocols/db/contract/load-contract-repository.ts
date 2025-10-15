import { type ContractModel } from "../../../../domain/models/contract";

export interface LoadContractRepository {
  load(id: string): Promise<ContractModel | null>;
}
