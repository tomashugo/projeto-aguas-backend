import { type ListStatus } from "../../../domain/usecases/list-status";
import { type StatusModel } from "../../../domain/models/status";
import { type ListStatusRepository } from "../../protocols/db/status/list-status-repository";

export class DbListStatus implements ListStatus {
  constructor(private readonly listStatusRepository: ListStatusRepository) {}

  async list(): Promise<StatusModel[]> {
    return await this.listStatusRepository.list();
  }
}
