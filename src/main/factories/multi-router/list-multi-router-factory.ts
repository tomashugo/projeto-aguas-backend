import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'
import { ListMultiRouterController } from '../../../presentation/controllers/multi-router/list-multi-router'
import { MultiRouterMongoRepository } from '../../../infra/db/mongodb/multi-router/multi-router-mongo-repository'
import { DbListMultiRouter } from '../../../data/usecases/multi-router/db-list-multi-router'

export const makeListMultiRouterController = (): Controller => {
  const multiRouterMongoRepository = new MultiRouterMongoRepository()
  const dbListMultiRouter = new DbListMultiRouter(multiRouterMongoRepository)
  const listMultiRouterController = new ListMultiRouterController(dbListMultiRouter)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(listMultiRouterController, logMongoRepository)
}
