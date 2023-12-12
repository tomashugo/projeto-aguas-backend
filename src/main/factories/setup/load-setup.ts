import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'
import { LoadSetupController } from '../../../presentation/controllers/setup/load-setup-controller'
import { DbLoadSetup } from '../../../data/usecases/load-setup/db-load-setup'
import { SetupMongoRepository } from '../../../infra/db/mongodb/setup/setup-mongo-repository'

export const makeLoadSetupController = (): Controller => {
  const setupMongoRepository = new SetupMongoRepository()
  const dbLoadSetup = new DbLoadSetup(setupMongoRepository)
  const loadSetupController = new LoadSetupController(dbLoadSetup)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(loadSetupController, logMongoRepository)
}
