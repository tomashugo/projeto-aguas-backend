import {
  type CreateStatus,
  type CreateStatusModel,
} from "../../../domain/usecases/create-status";
import { type StatusModel } from "../../../domain/models/status";
import { type CreateStatusRepository } from "../../protocols/db/status/create-status-repository";

export class DbCreateStatus implements CreateStatus {
  constructor(
    private readonly createStatusRepository: CreateStatusRepository
  ) {}

  async create(status: CreateStatusModel): Promise<StatusModel> {
    return await this.createStatusRepository.create(status);
  }
}
