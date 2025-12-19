import { type ChecklistTemplateModel } from "../models/checklist";

export interface ListChecklistTemplateFilters {
  contractId?: string;
  triggerMoment?: string;
}

export interface ListChecklistTemplate {
  list(filters: ListChecklistTemplateFilters): Promise<ChecklistTemplateModel[]>;
}

