import { BaseModel } from "../../../domain/models/contract";
import { LoadBase } from "../../../domain/usecases/load-base";
import { LoadBaseRepository } from "../../protocols/db/base/load-base-repository";

export class DbLoadBase implements LoadBase {
  constructor(private readonly loadBaseRepository: LoadBaseRepository) {}

  async load(id: string): Promise<BaseModel | null> {
    const base = await this.loadBaseRepository.load(id);
    return base;
  }
}

