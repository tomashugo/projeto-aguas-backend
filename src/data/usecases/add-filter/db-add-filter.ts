import { type FilterModel } from '../../../domain/models/filter'
import { type AddFilter, type AddFilterModel } from '../../../domain/usecases/add-filter'
import { type AddFilterRepository } from '../../protocols/db/filter/add-filter-repository'

export class DbAddFilter implements AddFilter {
  constructor (
    private readonly addFilterRepository: AddFilterRepository
  ) { }

  async add (filterData: AddFilterModel): Promise<FilterModel> {
    const filter = await this.addFilterRepository.add(Object.assign({}, filterData))
    return filter
  }
}
