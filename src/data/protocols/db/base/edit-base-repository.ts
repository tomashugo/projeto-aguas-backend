import { BaseModel } from "../../../../domain/models/contract";

export interface EditBaseRepository {
  edit(baseData: BaseModel): Promise<BaseModel>;
}

