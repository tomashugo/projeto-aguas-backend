import { BaseModel } from "../../../../domain/models/contract";

export interface LoadBaseRepository {
  load(id: string): Promise<BaseModel | null>;
}

