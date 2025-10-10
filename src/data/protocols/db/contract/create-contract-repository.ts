import { ContractModel } from '../../../../domain/models/contract'
import { CreateContractModel } from '../../../../domain/usecases/create-contract'

export interface CreateContractRepository {
  create (contractData: CreateContractModel): Promise<ContractModel>
}
