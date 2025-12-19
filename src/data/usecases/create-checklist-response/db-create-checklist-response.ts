import {
  type CreateChecklistResponse,
  type CreateChecklistResponseInput,
} from "../../../domain/usecases/create-checklist-response";
import { type ChecklistResponseModel } from "../../../domain/models/checklist";
import { type CreateChecklistResponseRepository } from "../../protocols/db/checklist/create-checklist-response-repository";

export class DbCreateChecklistResponse implements CreateChecklistResponse {
  constructor(
    private readonly createChecklistResponseRepository: CreateChecklistResponseRepository
  ) {}

  async create(data: CreateChecklistResponseInput): Promise<ChecklistResponseModel> {
    return await this.createChecklistResponseRepository.createChecklistResponse(data);
  }
}

