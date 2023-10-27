import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbAddFilter } from '../../../data/usecases/add-filter/db-add-filter'
import { FilterMongoRepository } from '../../../infra/db/mongodb/filter/filter-mongo-repository'
import { FilterController } from '../../../presentation/controllers/filter/filter-controller'
import { type Controller } from '../../../presentation/protocols'
import { makeFilterValidation } from './filter-validation-factory'

export const makeFilterController = (): Controller => {
  const filterMongoRepository = new FilterMongoRepository()
  const dbAddFilter = new DbAddFilter(filterMongoRepository)
  const validationComposite = makeFilterValidation()
  const filterController = new FilterController(dbAddFilter, validationComposite)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(filterController, logMongoRepository)
}
