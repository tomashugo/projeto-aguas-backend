import { type ContractModel } from '../models/contract'

export interface CreateContractModel {
  number: string
  contracto: string
  cnpj: string
  cpf: string
  alias: string
  startValidity: Date
  endValidity: Date
  statusText: string
  planId: string
}

export interface CreateContract {
  create (contract: CreateContractModel): Promise<ContractModel>
}
