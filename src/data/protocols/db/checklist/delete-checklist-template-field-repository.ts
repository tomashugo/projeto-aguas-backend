import { type ChecklistTemplateFieldModel } from "../../../../domain/models/checklist";

export interface DeleteChecklistTemplateFieldRepository {
  hasFieldResponses(fieldId: string): Promise<boolean>;
  loadFieldById(fieldId: string, contractId?: string): Promise<ChecklistTemplateFieldModel | null>;
  delete(fieldId: string): Promise<void>;
}

