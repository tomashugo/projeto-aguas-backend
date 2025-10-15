import { type EditStatus } from "../../../domain/usecases/edit-status";
import { type StatusModel } from "../../../domain/models/status";
import { type EditStatusRepository } from "../../protocols/db/status/edit-status-repository";

export class DbEditStatus implements EditStatus {
  constructor(private readonly editStatusRepository: EditStatusRepository) {}

  async edit(statusData: StatusModel): Promise<StatusModel> {
    return await this.editStatusRepository.edit(statusData);
  }
}
