import { type ChecklistTemplateModel } from "../../../../domain/models/checklist";
import { type CreateChecklistTemplateInput } from "../../../../domain/usecases/create-checklist-template";

export interface CreateChecklistTemplateRepository {
  create(data: CreateChecklistTemplateInput): Promise<ChecklistTemplateModel>;
}



