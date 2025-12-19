import { type LoadChecklistTemplate } from "../../../domain/usecases/load-checklist-template";
import { type ChecklistTemplateModel } from "../../../domain/models/checklist";
import { type LoadChecklistTemplateRepository } from "../../protocols/db/checklist/load-checklist-template-repository";

export class DbLoadChecklistTemplate implements LoadChecklistTemplate {
  constructor(
    private readonly loadChecklistTemplateRepository: LoadChecklistTemplateRepository
  ) {}

  async load(id: string, contractId?: string): Promise<ChecklistTemplateModel | null> {
    return await this.loadChecklistTemplateRepository.load(id, contractId);
  }
}

