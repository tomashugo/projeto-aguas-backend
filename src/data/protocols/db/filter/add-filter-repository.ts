import { type FilterModel } from '../../../../domain/models/filter'
import { type AddFilterModel } from '../../../../domain/usecases/add-filter'

export interface AddFilterRepository {
  add (filterData: AddFilterModel): Promise<FilterModel>
}
