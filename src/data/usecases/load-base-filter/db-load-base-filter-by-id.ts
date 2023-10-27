import { type BaseFilterModel } from '../../../domain/models/base-filter'
import { type LoadBaseFilterById } from '../../../domain/usecases/load-base-filter-by-id'
import { type LoadBaseFilterByIdRepository } from '../../protocols/db/base-filter/load-base-filter-by-id-repository'

export class DbLoadBaseFilterById implements LoadBaseFilterById {
  constructor (
    private readonly loadBaseFilterByIdRepository: LoadBaseFilterByIdRepository
  ) { }

  async load (id: string): Promise<BaseFilterModel | null> {
    return await this.loadBaseFilterByIdRepository.load(id)
  }
}
