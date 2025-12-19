export interface DeleteChecklistTemplateField {
  delete(fieldId: string, contractId?: string): Promise<void>;
}

