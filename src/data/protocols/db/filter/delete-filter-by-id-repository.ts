export interface DeleteFilterByIdRepository {
  delete (id: string): Promise<void>
}
