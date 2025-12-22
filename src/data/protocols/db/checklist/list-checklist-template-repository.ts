import { type ChecklistTemplateModel } from "../../../../domain/models/checklist";
import { type ListChecklistTemplateFilters } from "../../../../domain/usecases/list-checklist-template";

export interface ListChecklistTemplateRepository {
  list(filters: ListChecklistTemplateFilters): Promise<ChecklistTemplateModel[]>;
}



