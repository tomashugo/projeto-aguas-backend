import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'
import { DownloadSobrasController } from '../../../presentation/controllers/download/download-sobras-controller'
import { BaseFilterMongoRepository } from '../../../infra/db/mongodb/base-filter/base-filter-mongo-repository'
import { DbLoadBaseFilterById } from '../../../data/usecases/load-base-filter/db-load-base-filter-by-id'

export const makeDownloadSobrasController = (): Controller => {
  const filterMongoRepository = new BaseFilterMongoRepository()
  const dbLoadBaseFilterById = new DbLoadBaseFilterById(filterMongoRepository)
  const downloadSobrasController = new DownloadSobrasController(dbLoadBaseFilterById)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(downloadSobrasController, logMongoRepository)
}
