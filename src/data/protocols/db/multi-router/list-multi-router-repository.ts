import { MultiRouterModel } from '../../../../domain/models/multi-router'

export interface ListMultiRouterRepository {
  list (): Promise<MultiRouterModel[]>
}
