import { type FilterModel } from '../../../../domain/models/filter'

export interface LoadFilterByIdRepository {
  load (id: string): Promise<FilterModel | null>
}
