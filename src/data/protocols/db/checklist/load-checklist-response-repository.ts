import { type ChecklistResponseModel } from "../../../../domain/models/checklist";

export interface LoadChecklistResponseRepository {
  loadResponse(id: string, contractId?: string): Promise<ChecklistResponseModel | null>;
}

