import { type FilterModel } from '../../../domain/models/filter'
import { type EditFilter } from '../../../domain/usecases/edit-filter'
import { type EditFilterRepository } from '../../protocols/db/filter/edit-filter-repository'

export class DbEditFilter implements EditFilter {
  constructor (
    private readonly editFilterRepository: EditFilterRepository
  ) { }

  async edit (editData: FilterModel): Promise<FilterModel> {
    const filter = await this.editFilterRepository.edit(editData)
    return filter
  }
}
