import { type ChecklistTemplateModel } from "../models/checklist";

export interface EditChecklistTemplateFieldInput {
  label: string;
  fieldType: string;
  options?: string[];
  order: number;
}

export interface EditChecklistTemplateInput {
  id: string;
  name: string;
  triggerMoment: string;
  isRequired: boolean;
  contractId?: string;
  fields: EditChecklistTemplateFieldInput[];
}

export interface EditChecklistTemplate {
  edit(data: EditChecklistTemplateInput): Promise<ChecklistTemplateModel>;
}

