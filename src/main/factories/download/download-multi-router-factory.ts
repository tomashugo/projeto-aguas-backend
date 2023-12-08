import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { DownloadController } from '../../../presentation/controllers/download/download-controller'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { AccountMongoRepository } from '../../../infra/db/mongodb/account/account-mongo-repository'
import { type Controller } from '../../../presentation/protocols'
import { DownloadMultiRouterController } from '../../../presentation/controllers/download/download-multi-router-controller'

export const makeDownloadMultiRouterController = (): Controller => {
  const accountMongoRepository = new AccountMongoRepository()
  const downloadController = new DownloadMultiRouterController(accountMongoRepository)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(downloadController, logMongoRepository)
}
