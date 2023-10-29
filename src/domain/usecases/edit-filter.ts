import { type FilterModel } from '../models/filter'

export interface EditFilter {
  edit (editData: FilterModel): Promise<FilterModel>
}
