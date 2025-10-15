import { type ContractModel } from "../models/contract";

export interface LoadContract {
  load(id: string): Promise<ContractModel | null>;
}
