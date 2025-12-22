export interface DeleteBase {
  delete(id: string): Promise<void>;
}

