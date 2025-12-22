import { type ChecklistResponseModel } from "../models/checklist";

export interface CreateChecklistFieldResponseInput {
  checklistTemplateFieldId: string;
  value: string;
}

export interface CreateChecklistResponseInput {
  checklistTemplateId: string;
  accountId: string;
  contractId: string;
  orderId?: string | null;
  serviceBasketId?: string | null;
  fieldResponses: CreateChecklistFieldResponseInput[];
}

export interface CreateChecklistResponse {
  create(data: CreateChecklistResponseInput): Promise<ChecklistResponseModel>;
}



