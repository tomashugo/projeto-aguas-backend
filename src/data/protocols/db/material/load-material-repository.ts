import { type MaterialModel } from "../../../../domain/models/material";

export interface LoadMaterialRepository {
  load(id: string): Promise<MaterialModel | null>;
}

