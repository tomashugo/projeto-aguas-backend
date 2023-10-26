import { DbItemCountBaseClients } from '../../../data/usecases/item-count-base-client/db-item-count-base-client'
import { BaseClientsMongoRepository } from '../../../infra/db/mongodb/base-clients/base-clients-mongo-repository'
import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { ItemCountBaseClientsController } from '../../../presentation/controllers/base-clients/item-count-base-clients'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'

export const makeItemCounteBaseClientsController = (): Controller => {
  const baseClientesMongoRepository = new BaseClientsMongoRepository()
  const dbItemCountBaseClients = new DbItemCountBaseClients(baseClientesMongoRepository)
  const itemCountBaseClientsController = new ItemCountBaseClientsController(dbItemCountBaseClients)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(itemCountBaseClientsController, logMongoRepository)
}
