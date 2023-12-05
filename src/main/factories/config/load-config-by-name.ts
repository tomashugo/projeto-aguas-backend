import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'
import { ConfigMongoRepository } from '../../../infra/db/mongodb/config/config-mongo-repository'
import { DbLoadConfig } from '../../../data/usecases/load-config/db-load-config'
import { LoadConfigController } from '../../../presentation/controllers/config/load-config-controller'

export const makeLoadConfigByNameController = (): Controller => {
  const configMongoRepository = new ConfigMongoRepository()
  const dbLoadConfigByName = new DbLoadConfig(configMongoRepository)
  const loadConfigController = new LoadConfigController(dbLoadConfigByName)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(loadConfigController, logMongoRepository)
}
