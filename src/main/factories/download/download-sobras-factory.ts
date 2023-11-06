import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadBaseFilterById } from '../../../data/usecases/load-base-filter/db-load-base-filter-by-id'
import { AccountMongoRepository } from '../../../infra/db/mongodb/account/account-mongo-repository'
import { BaseFilterMongoRepository } from '../../../infra/db/mongodb/base-filter/base-filter-mongo-repository'
import { DownloadSobrasController } from '../../../presentation/controllers/download/download-sobras-controller'
import { type Controller } from '../../../presentation/protocols'

export const makeDownloadSobrasController = (): Controller => {
  const accountMongoRepository = new AccountMongoRepository()
  const filterMongoRepository = new BaseFilterMongoRepository()
  const dbLoadBaseFilterById = new DbLoadBaseFilterById(filterMongoRepository)
  const downloadSobrasController = new DownloadSobrasController(dbLoadBaseFilterById, accountMongoRepository)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(downloadSobrasController, logMongoRepository)
}
