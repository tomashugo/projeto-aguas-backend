import { type FilterModel } from '../../../../domain/models/filter'

export interface EditFilterRepository {
  edit (filterData: FilterModel): Promise<FilterModel>
}
