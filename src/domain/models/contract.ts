export interface ContractModel {
  id: string
  number: string
  contractor: string
  cnpj: string
  cpf: string
  alias: string
  startValidity: Date
  endValidity: Date
  statusText: string
  planId: string
  createdAt: Date
  updatedAt: Date
}
