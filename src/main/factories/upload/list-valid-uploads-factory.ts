import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { UploadedFileMongoRepository } from '../../../infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository'
import { ListValidUploadsController } from '../../../presentation/controllers/upload/list-valid-uploads-controller'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'

export const makeListValidUploadsController = (): Controller => {
  const validUploadedFileMongoRepository = new UploadedFileMongoRepository()
  const listValidUploadsController = new ListValidUploadsController(validUploadedFileMongoRepository)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(listValidUploadsController, logMongoRepository)
}
