import {
  type CreateMaterial,
  type CreateMaterialModel,
} from "../../../domain/usecases/create-material";
import { type MaterialModel } from "../../../domain/models/material";
import { type CreateMaterialRepository } from "../../protocols/db/material/create-material-repository";

export class DbCreateMaterial implements CreateMaterial {
  constructor(
    private readonly createMaterialRepository: CreateMaterialRepository
  ) {}

  async create(material: CreateMaterialModel): Promise<MaterialModel> {
    return await this.createMaterialRepository.create(material);
  }
}

