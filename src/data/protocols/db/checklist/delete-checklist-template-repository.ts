export interface DeleteChecklistTemplateRepository {
  delete(id: string, contractId?: string): Promise<void>;
  hasResponses(id: string): Promise<boolean>;
}

