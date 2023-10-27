import { type BaseFilterModel } from '../../../../domain/models/base-filter'

export interface LoadBaseFilterByIdRepository {
  load (id: string): Promise<BaseFilterModel | null>
}
