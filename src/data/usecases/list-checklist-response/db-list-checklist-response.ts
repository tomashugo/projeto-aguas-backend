import {
  type ListChecklistResponse,
  type ListChecklistResponseFilters,
} from "../../../domain/usecases/list-checklist-response";
import { type ChecklistResponseModel } from "../../../domain/models/checklist";
import { type ListChecklistResponseRepository } from "../../protocols/db/checklist/list-checklist-response-repository";

export class DbListChecklistResponse implements ListChecklistResponse {
  constructor(
    private readonly listChecklistResponseRepository: ListChecklistResponseRepository
  ) {}

  async list(filters: ListChecklistResponseFilters): Promise<ChecklistResponseModel[]> {
    return await this.listChecklistResponseRepository.listResponses(filters);
  }
}

