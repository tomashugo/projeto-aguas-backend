import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadBaseFilterById } from '../../../data/usecases/load-base-filter/db-load-base-filter-by-id'
import { BaseFilterMongoRepository } from '../../../infra/db/mongodb/base-filter/base-filter-mongo-repository'
import { LoadBaseFilterController } from '../../../presentation/controllers/base-filter/load-base-filter'

import { type Controller } from '../../../presentation/protocols'

export const makeLoadBaseFilterController = (): Controller => {
  const filterMongoRepository = new BaseFilterMongoRepository()
  const dbLoadBaseFilterById = new DbLoadBaseFilterById(filterMongoRepository)
  const filterController = new LoadBaseFilterController(dbLoadBaseFilterById)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(filterController, logMongoRepository)
}
