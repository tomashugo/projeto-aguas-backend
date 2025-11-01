import { type MaterialModel } from "../models/material";

export interface ListMaterial {
  list(contractId?: string): Promise<MaterialModel[]>;
}

