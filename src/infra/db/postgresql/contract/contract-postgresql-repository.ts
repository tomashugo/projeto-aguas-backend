import { CreateContractRepository } from '../../../../data/protocols/db/contract/create-contract-repository'
import { ContractModel } from '../../../../domain/models/contract'
import { CreateContractModel } from '../../../../domain/usecases/create-contract'

export class ContractPostgresqlRepository implements CreateContractRepository {
  async create (contractData: CreateContractModel): Promise<ContractModel> {
    return new Promise((resolve) => resolve({ id: 'any_id', ...contractData }))
  }
}
