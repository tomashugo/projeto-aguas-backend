import { BaseModel } from "../../../domain/models/contract";
import { ListBase } from "../../../domain/usecases/list-base";
import { ListBaseRepository } from "../../protocols/db/base/list-base-repository";

export class DbListBase implements ListBase {
  constructor(private readonly listBaseRepository: ListBaseRepository) {}

  async list(contractId?: string): Promise<BaseModel[]> {
    const bases = await this.listBaseRepository.list(contractId);
    return bases;
  }
}

