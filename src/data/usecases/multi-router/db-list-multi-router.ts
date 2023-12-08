import { MultiRouterModel } from '../../../domain/models/multi-router'
import { ListMultiRouter } from '../../../domain/usecases/list-multi-router'
import { ListMultiRouterRepository } from '../../protocols/db/multi-router/list-multi-router-repository'

export class DbListMultiRouter implements ListMultiRouter {
  constructor (
    private readonly listMultiRouterRepository: ListMultiRouterRepository
  ) { }

  async list (): Promise<MultiRouterModel[]> {
    const list = await this.listMultiRouterRepository.list()
    return list
  }
}
