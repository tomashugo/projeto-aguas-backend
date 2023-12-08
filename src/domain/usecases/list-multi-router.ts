import { MultiRouterModel } from '../models/multi-router'

export interface ListMultiRouter {
  list (): Promise<MultiRouterModel[]>
}
