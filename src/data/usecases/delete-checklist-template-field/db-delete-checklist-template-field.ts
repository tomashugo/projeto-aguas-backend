import { type DeleteChecklistTemplateField } from "../../../domain/usecases/delete-checklist-template-field";
import { type DeleteChecklistTemplateFieldRepository } from "../../protocols/db/checklist/delete-checklist-template-field-repository";

export class DbDeleteChecklistTemplateField implements DeleteChecklistTemplateField {
  constructor(
    private readonly deleteChecklistTemplateFieldRepository: DeleteChecklistTemplateFieldRepository
  ) {}

  async delete(fieldId: string, contractId?: string): Promise<void> {
    // Verificar se o campo existe e pertence ao contrato (se contractId foi fornecido)
    const field = await this.deleteChecklistTemplateFieldRepository.loadFieldById(
      fieldId,
      contractId
    );

    if (!field) {
      throw new Error("Checklist template field not found");
    }

    // Verificar se há respostas vinculadas
    const hasResponses = await this.deleteChecklistTemplateFieldRepository.hasFieldResponses(
      fieldId
    );

    if (hasResponses) {
      throw new Error("Cannot delete checklist template field with existing responses");
    }

    // Deletar o campo
    await this.deleteChecklistTemplateFieldRepository.delete(fieldId);
  }
}

