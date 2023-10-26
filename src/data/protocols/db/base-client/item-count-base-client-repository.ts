export interface ItemCountBaseClientRepository {
  count (id: string): Promise<number>
}
