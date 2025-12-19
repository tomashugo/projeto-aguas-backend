import { type DeleteChecklistTemplate } from "../../../domain/usecases/delete-checklist-template";
import { type DeleteChecklistTemplateRepository } from "../../protocols/db/checklist/delete-checklist-template-repository";

export class DbDeleteChecklistTemplate implements DeleteChecklistTemplate {
  constructor(
    private readonly deleteChecklistTemplateRepository: DeleteChecklistTemplateRepository
  ) {}

  async delete(id: string, contractId?: string): Promise<void> {
    // Verificar se o template tem respostas vinculadas
    const hasResponses = await this.deleteChecklistTemplateRepository.hasResponses(id);
    if (hasResponses) {
      throw new Error("Cannot delete checklist template with existing responses");
    }

    await this.deleteChecklistTemplateRepository.delete(id, contractId);
  }
}

