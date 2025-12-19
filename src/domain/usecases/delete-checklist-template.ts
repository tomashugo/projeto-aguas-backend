export interface DeleteChecklistTemplate {
  delete(id: string, contractId?: string): Promise<void>;
}

