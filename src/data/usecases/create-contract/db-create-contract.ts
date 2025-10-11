import { ContractModel } from '../../../domain/models/contract'
import { CreateContract, CreateContractModel } from '../../../domain/usecases/create-contract'
import { CreateContractRepository } from '../../protocols/db/contract/create-contract-repository'
import { z } from 'zod'

export class DbCreateContract implements CreateContract {
  constructor (private readonly createContractRepository: CreateContractRepository) { }

  async create (contractData: CreateContractModel): Promise<ContractModel> {
    const CreateContractSchema = z.object({
      number: z.string(),
      contractor: z.string(),
      cnpj: z.string(),
      cpf: z.string(),
      alias: z.string(),
      startValidity: z.coerce.date(),
      endValidity: z.coerce.date(),
      statusText: z.string(),
      planId: z.string(),
    })

    try {
      CreateContractSchema.parse(contractData)
    } catch (err) {
      throw new Error('Invalid contract data')
    }

    const contract = await this.createContractRepository.create(Object.assign({}, contractData))
    return contract
  }
}
