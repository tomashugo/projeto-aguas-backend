import { type LoadStatus } from "../../../domain/usecases/load-status";
import { type StatusModel } from "../../../domain/models/status";
import { type LoadStatusRepository } from "../../protocols/db/status/load-status-repository";

export class DbLoadStatus implements LoadStatus {
  constructor(private readonly loadStatusRepository: LoadStatusRepository) {}

  async load(id: string): Promise<StatusModel | null> {
    return await this.loadStatusRepository.load(id);
  }
}
