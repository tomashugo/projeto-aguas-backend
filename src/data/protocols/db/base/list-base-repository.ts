import { BaseModel } from "../../../../domain/models/contract";

export interface ListBaseRepository {
  list(contractId?: string): Promise<BaseModel[]>;
}

