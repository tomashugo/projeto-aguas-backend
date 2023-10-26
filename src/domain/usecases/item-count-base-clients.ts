export interface ItemCountBaseClients {
  count (id: string): Promise<number>
}
