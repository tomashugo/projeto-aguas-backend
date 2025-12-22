import { type BaseModel } from "../models/contract";

export interface EditBase {
  edit(baseData: BaseModel): Promise<BaseModel>;
}

