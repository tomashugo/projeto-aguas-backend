import {
  type EditChecklistTemplate,
  type EditChecklistTemplateInput,
} from "../../../domain/usecases/edit-checklist-template";
import { type ChecklistTemplateModel } from "../../../domain/models/checklist";
import { type EditChecklistTemplateRepository } from "../../protocols/db/checklist/edit-checklist-template-repository";

export class DbEditChecklistTemplate implements EditChecklistTemplate {
  constructor(
    private readonly editChecklistTemplateRepository: EditChecklistTemplateRepository
  ) {}

  async edit(data: EditChecklistTemplateInput): Promise<ChecklistTemplateModel> {
    return await this.editChecklistTemplateRepository.edit(data);
  }
}



