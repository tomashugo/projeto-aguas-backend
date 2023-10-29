import { DbEditFilter } from '../../../data/usecases/edit-filter/db-edit-filter'
import { FilterMongoRepository } from '../../../infra/db/mongodb/filter/filter-mongo-repository'
import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { EditFilterController } from '../../../presentation/controllers/filter/edit-filter-controller'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'

export const makeEditFilterController = (): Controller => {
  const filterMongoRepository = new FilterMongoRepository()
  const dbEditFilter = new DbEditFilter(filterMongoRepository)
  const editFilterController = new EditFilterController(dbEditFilter)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(editFilterController, logMongoRepository)
}
