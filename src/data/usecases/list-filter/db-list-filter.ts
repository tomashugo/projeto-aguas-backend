import { type FilterModel } from '../../../domain/models/filter'
import { type ListFilter } from '../../../domain/usecases/list-filter'
import { type ListFilterRepository } from '../../protocols/db/filter/list-filter-repository'

export class DbListFilter implements ListFilter {
  constructor (
    private readonly listFilterRepository: ListFilterRepository
  ) { }

  async list (): Promise<FilterModel[]> {
    const list = await this.listFilterRepository.list()
    return list
  }

  async listWithSkip (skip: number): Promise<FilterModel[]> {
    const list = await this.listFilterRepository.listWithSkip(skip)
    return list
  }
}
