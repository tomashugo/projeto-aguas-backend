import { type MaterialModel } from "../models/material";

export interface LoadMaterial {
  load(id: string): Promise<MaterialModel | null>;
}

