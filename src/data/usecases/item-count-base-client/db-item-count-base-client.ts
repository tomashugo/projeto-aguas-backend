import { type ItemCountBaseClients } from '../../../domain/usecases/item-count-base-clients'
import { type ItemCountBaseClientRepository } from '../../protocols/db/base-client/item-count-base-client-repository'

export class DbItemCountBaseClients implements ItemCountBaseClients {
  constructor (private readonly itemCountBaseClientesRepository: ItemCountBaseClientRepository) { }

  async count (id: string): Promise<number> {
    const count = await this.itemCountBaseClientesRepository.count(id)
    return count
  }
}
