import { BaseModel } from "../../../domain/models/contract";
import { CreateBase, CreateBaseModel } from "../../../domain/usecases/create-base";
import { CreateBaseRepository } from "../../protocols/db/base/create-base-repository";

export class DbCreateBase implements CreateBase {
  constructor(private readonly createBaseRepository: CreateBaseRepository) {}

  async create(baseData: CreateBaseModel): Promise<BaseModel> {
    if (!baseData.name || !baseData.contractId) {
      throw new Error("Name and contractId are required");
    }

    const base = await this.createBaseRepository.create(baseData);
    return base;
  }
}

