import { type MaterialModel } from "../../../../domain/models/material";
import { type CreateMaterialModel } from "../../../../domain/usecases/create-material";

export interface CreateMaterialRepository {
  create(material: CreateMaterialModel): Promise<MaterialModel>;
}

