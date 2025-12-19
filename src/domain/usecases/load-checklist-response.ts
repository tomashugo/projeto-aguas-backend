import { type ChecklistResponseModel } from "../models/checklist";

export interface LoadChecklistResponse {
  load(id: string, contractId?: string): Promise<ChecklistResponseModel | null>;
}

