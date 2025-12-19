import { type ChecklistTemplateModel } from "../../../../domain/models/checklist";

export interface LoadChecklistTemplateRepository {
  load(id: string, contractId?: string): Promise<ChecklistTemplateModel | null>;
}

