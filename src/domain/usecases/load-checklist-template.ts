import { type ChecklistTemplateModel } from "../models/checklist";

export interface LoadChecklistTemplate {
  load(id: string, contractId?: string): Promise<ChecklistTemplateModel | null>;
}

