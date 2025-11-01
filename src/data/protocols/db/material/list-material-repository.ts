import { type MaterialModel } from "../../../../domain/models/material";

export interface ListMaterialRepository {
  list(contractId?: string): Promise<MaterialModel[]>;
}

