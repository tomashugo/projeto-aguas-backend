import { type ListMaterial } from "../../../domain/usecases/list-material";
import { type MaterialModel } from "../../../domain/models/material";
import { type ListMaterialRepository } from "../../protocols/db/material/list-material-repository";

export class DbListMaterial implements ListMaterial {
  constructor(
    private readonly listMaterialRepository: ListMaterialRepository
  ) {}

  async list(contractId?: string): Promise<MaterialModel[]> {
    return await this.listMaterialRepository.list(contractId);
  }
}

