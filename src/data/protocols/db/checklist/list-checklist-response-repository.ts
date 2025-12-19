import { type ChecklistResponseModel } from "../../../../domain/models/checklist";
import { type ListChecklistResponseFilters } from "../../../../domain/usecases/list-checklist-response";

export interface ListChecklistResponseRepository {
  listResponses(filters: ListChecklistResponseFilters): Promise<ChecklistResponseModel[]>;
}

