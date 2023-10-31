import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'
import { DownloadController } from '../../../presentation/controllers/download/download-controller'

export const makeDownloadController = (): Controller => {
  const downloadController = new DownloadController()
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(downloadController, logMongoRepository)
}
