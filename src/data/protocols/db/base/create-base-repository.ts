import { BaseModel } from "../../../../domain/models/contract";
import { CreateBaseModel } from "../../../../domain/usecases/create-base";

export interface CreateBaseRepository {
  create(baseData: CreateBaseModel): Promise<BaseModel>;
}

