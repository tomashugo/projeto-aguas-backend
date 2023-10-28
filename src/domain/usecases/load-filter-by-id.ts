import { type FilterModel } from '../models/filter'

export interface LoadFilterById {
  load (id: string): Promise<FilterModel | null>
}
