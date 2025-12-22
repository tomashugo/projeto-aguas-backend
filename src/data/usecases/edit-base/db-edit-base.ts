import { BaseModel } from "../../../domain/models/contract";
import { EditBase } from "../../../domain/usecases/edit-base";
import { EditBaseRepository } from "../../protocols/db/base/edit-base-repository";

export class DbEditBase implements EditBase {
  constructor(private readonly editBaseRepository: EditBaseRepository) {}

  async edit(baseData: BaseModel): Promise<BaseModel> {
    if (!baseData.id) {
      throw new Error("Base ID is required");
    }

    const base = await this.editBaseRepository.edit(baseData);
    return base;
  }
}

