import { type MaterialModel } from "../../../../domain/models/material";

export interface EditMaterialRepository {
  edit(material: MaterialModel): Promise<MaterialModel>;
}

