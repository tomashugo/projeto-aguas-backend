import { type ChecklistResponseModel } from "../../../../domain/models/checklist";
import { type CreateChecklistResponseInput } from "../../../../domain/usecases/create-checklist-response";

export interface CreateChecklistResponseRepository {
  createChecklistResponse(data: CreateChecklistResponseInput): Promise<ChecklistResponseModel>;
}

