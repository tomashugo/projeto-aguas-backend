import {
  type ListChecklistTemplate,
  type ListChecklistTemplateFilters,
} from "../../../domain/usecases/list-checklist-template";
import { type ChecklistTemplateModel } from "../../../domain/models/checklist";
import { type ListChecklistTemplateRepository } from "../../protocols/db/checklist/list-checklist-template-repository";

export class DbListChecklistTemplate implements ListChecklistTemplate {
  constructor(
    private readonly listChecklistTemplateRepository: ListChecklistTemplateRepository
  ) {}

  async list(filters: ListChecklistTemplateFilters): Promise<ChecklistTemplateModel[]> {
    return await this.listChecklistTemplateRepository.list(filters);
  }
}



