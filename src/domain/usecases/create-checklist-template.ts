import { type ChecklistTemplateModel } from "../models/checklist";

export interface CreateChecklistTemplateFieldInput {
  label: string;
  fieldType: string;
  options?: string[];
  order: number;
}

export interface CreateChecklistTemplateInput {
  name: string;
  triggerMoment: string;
  isRequired: boolean;
  contractId: string;
  fields: CreateChecklistTemplateFieldInput[];
}

export interface CreateChecklistTemplate {
  create(data: CreateChecklistTemplateInput): Promise<ChecklistTemplateModel>;
}



