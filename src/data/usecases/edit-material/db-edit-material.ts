import { type EditMaterial } from "../../../domain/usecases/edit-material";
import { type MaterialModel } from "../../../domain/models/material";
import { type EditMaterialRepository } from "../../protocols/db/material/edit-material-repository";

export class DbEditMaterial implements EditMaterial {
  constructor(
    private readonly editMaterialRepository: EditMaterialRepository
  ) {}

  async edit(material: MaterialModel): Promise<MaterialModel> {
    return await this.editMaterialRepository.edit(material);
  }
}

