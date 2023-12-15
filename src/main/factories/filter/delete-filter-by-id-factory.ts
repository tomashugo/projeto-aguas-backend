import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadFilterById } from '../../../data/usecases/load-filter/db-load-filter-by-id'
import { FilterMongoRepository } from '../../../infra/db/mongodb/filter/filter-mongo-repository'
import { type Controller } from '../../../presentation/protocols'
import { DbDeleteFilterById } from '../../../data/usecases/delete-filter/db-load-filter-by-id'
import { DeleteFilterController } from '../../../presentation/controllers/filter/delete-filter-controller'

export const makeDeleteFilterByIdController = (): Controller => {
  const loadFilterByIdMongoRepository = new FilterMongoRepository()
  const dbLoadFilterById = new DbLoadFilterById(loadFilterByIdMongoRepository)

  const deleteFilterByIdMongoRepository = new FilterMongoRepository()
  const dbDeleteFilterById = new DbDeleteFilterById(deleteFilterByIdMongoRepository)
  
  const deleteFilterByIdController = new DeleteFilterController(dbLoadFilterById, dbDeleteFilterById)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(deleteFilterByIdController, logMongoRepository)
}
