import { type MaterialModel } from "../models/material";

export interface EditMaterial {
  edit(material: MaterialModel): Promise<MaterialModel>;
}

