import { type BaseFilterModel } from '../models/base-filter'

export interface LoadBaseFilterById {
  load (id: string): Promise<BaseFilterModel | null>
}
