import { type LoadChecklistResponse } from "../../../domain/usecases/load-checklist-response";
import { type ChecklistResponseModel } from "../../../domain/models/checklist";
import { type LoadChecklistResponseRepository } from "../../protocols/db/checklist/load-checklist-response-repository";

export class DbLoadChecklistResponse implements LoadChecklistResponse {
  constructor(
    private readonly loadChecklistResponseRepository: LoadChecklistResponseRepository
  ) {}

  async load(id: string, contractId?: string): Promise<ChecklistResponseModel | null> {
    return await this.loadChecklistResponseRepository.loadResponse(id, contractId);
  }
}

