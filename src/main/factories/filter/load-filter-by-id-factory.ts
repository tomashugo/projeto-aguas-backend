import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadFilterById } from '../../../data/usecases/load-filter/db-load-filter-by-id'
import { FilterMongoRepository } from '../../../infra/db/mongodb/filter/filter-mongo-repository'
import { LoadFilterByIdController } from '../../../presentation/controllers/filter/load-filter-controller'
import { type Controller } from '../../../presentation/protocols'

export const makeLoadFilterByIdController = (): Controller => {
  const loadFilterByIdMongoRepository = new FilterMongoRepository()
  const dbLoadFilterById = new DbLoadFilterById(loadFilterByIdMongoRepository)
  const loadFilterByIdController = new LoadFilterByIdController(dbLoadFilterById)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(loadFilterByIdController, logMongoRepository)
}
