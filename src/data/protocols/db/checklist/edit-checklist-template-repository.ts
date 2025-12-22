import { type ChecklistTemplateModel } from "../../../../domain/models/checklist";
import { type EditChecklistTemplateInput } from "../../../../domain/usecases/edit-checklist-template";

export interface EditChecklistTemplateRepository {
  edit(data: EditChecklistTemplateInput): Promise<ChecklistTemplateModel>;
}



