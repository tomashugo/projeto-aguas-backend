import { type ContractModel } from "../models/contract";

export interface ListContract {
  list(): Promise<ContractModel[]>;
}
