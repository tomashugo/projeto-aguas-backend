import { type BaseModel } from "../models/contract";

export interface LoadBase {
  load(id: string): Promise<BaseModel | null>;
}

