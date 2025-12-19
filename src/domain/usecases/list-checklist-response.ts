import { type ChecklistResponseModel } from "../models/checklist";

export interface ListChecklistResponseFilters {
  contractId?: string;
  checklistTemplateId?: string;
  accountId?: string;
  orderId?: string;
  serviceBasketId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface ListChecklistResponse {
  list(filters: ListChecklistResponseFilters): Promise<ChecklistResponseModel[]>;
}

