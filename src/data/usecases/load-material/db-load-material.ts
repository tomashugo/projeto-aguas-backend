import { type LoadMaterial } from "../../../domain/usecases/load-material";
import { type MaterialModel } from "../../../domain/models/material";
import { type LoadMaterialRepository } from "../../protocols/db/material/load-material-repository";

export class DbLoadMaterial implements LoadMaterial {
  constructor(
    private readonly loadMaterialRepository: LoadMaterialRepository
  ) {}

  async load(id: string): Promise<MaterialModel | null> {
    return await this.loadMaterialRepository.load(id);
  }
}

