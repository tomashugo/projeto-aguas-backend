import { type FilterModel } from '../../../../domain/models/filter'

export interface ListFilterRepository {
  list (): Promise<FilterModel[]>
  listWithSkip (skip: number): Promise<FilterModel[]>
}
