import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { UploadedFileMongoRepository } from '../../../infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository'
import { ListUploadsController } from '../../../presentation/controllers/upload/list-uploads-controller'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'

export const makeListUploadsController = (): Controller => {
  const uploadedFileMongoRepository = new UploadedFileMongoRepository()
  const listUploadsController = new ListUploadsController(uploadedFileMongoRepository)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(listUploadsController, logMongoRepository)
}
