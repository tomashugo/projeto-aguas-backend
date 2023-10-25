import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { UploadedFileMongoRepository } from '../../../infra/db/mongodb/uploaded-file/uploaded-file-mongo-repository'
import { UploadController } from '../../../presentation/controllers/upload/upload-controller'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'
import { makeUploadValidation } from './upload-validation-factory'

import { type Controller } from '../../../presentation/protocols'

export const makeUploadController = (): Controller => {
  const uploadedFileMongoRepository = new UploadedFileMongoRepository()
  const uploadValidation = makeUploadValidation()
  const signUpController = new UploadController(uploadedFileMongoRepository, uploadValidation)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(signUpController, logMongoRepository)
}
