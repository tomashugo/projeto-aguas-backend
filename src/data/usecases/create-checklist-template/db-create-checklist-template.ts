import {
  type CreateChecklistTemplate,
  type CreateChecklistTemplateInput,
} from "../../../domain/usecases/create-checklist-template";
import { type ChecklistTemplateModel } from "../../../domain/models/checklist";
import { type CreateChecklistTemplateRepository } from "../../protocols/db/checklist/create-checklist-template-repository";

export class DbCreateChecklistTemplate implements CreateChecklistTemplate {
  constructor(
    private readonly createChecklistTemplateRepository: CreateChecklistTemplateRepository
  ) {}

  async create(data: CreateChecklistTemplateInput): Promise<ChecklistTemplateModel> {
    return await this.createChecklistTemplateRepository.create(data);
  }
}



