import { type BaseModel } from "../models/contract";

export interface ListBase {
  list(contractId?: string): Promise<BaseModel[]>;
}

