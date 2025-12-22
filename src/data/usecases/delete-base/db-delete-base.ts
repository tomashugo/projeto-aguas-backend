import { DeleteBase } from "../../../domain/usecases/delete-base";
import { DeleteBaseRepository } from "../../protocols/db/base/delete-base-repository";

export class DbDeleteBase implements DeleteBase {
  constructor(private readonly deleteBaseRepository: DeleteBaseRepository) {}

  async delete(id: string): Promise<void> {
    await this.deleteBaseRepository.delete(id);
  }
}

