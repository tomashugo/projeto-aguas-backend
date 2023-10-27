import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbListFilter } from '../../../data/usecases/list-filter/db-list-filter'
import { FilterMongoRepository } from '../../../infra/db/mongodb/filter/filter-mongo-repository'

import { ListFilterController } from '../../../presentation/controllers/filter/list-filter-controller'
import { type Controller } from '../../../presentation/protocols'

export const makeListFilterController = (): Controller => {
  const filterMongoRepository = new FilterMongoRepository()
  const dbListFilter = new DbListFilter(filterMongoRepository)
  const listFilterController = new ListFilterController(dbListFilter)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(listFilterController, logMongoRepository)
}
