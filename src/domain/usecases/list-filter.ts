import { type FilterModel } from '../models/filter'

export interface ListFilter {
  list (): Promise<FilterModel[]>
}
