import { type MaterialModel } from "../models/material";

export interface CreateMaterialModel {
  name: string;
  contractId: string;
  description?: string | null;
  unit?: string | null;
}

export interface CreateMaterial {
  create(material: CreateMaterialModel): Promise<MaterialModel>;
}

