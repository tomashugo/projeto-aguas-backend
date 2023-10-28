import { type FilterModel } from '../../../domain/models/filter'
import { type LoadFilterById } from '../../../domain/usecases/load-filter-by-id'
import { type LoadFilterByIdRepository } from '../../protocols/db/filter/load-filter-by-id-repository'

export class DbLoadFilterById implements LoadFilterById {
  constructor (
    private readonly loadFilterByIdRepository: LoadFilterByIdRepository
  ) { }

  async load (id: string): Promise<FilterModel | null> {
    return await this.loadFilterByIdRepository.load(id)
  }
}
