import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadAccountByEmail } from '../../../data/usecases/load-account/db-load-account-by-access-token'
import { AccountMongoRepository } from '../../../infra/db/mongodb/account/account-mongo-repository'
import { LoadAccountByEmailController } from '../../../presentation/controllers/login/load-account-by-access-token-controller'

import { type Controller } from '../../../presentation/protocols'

export const makeLoadAccountController = (): Controller => {
  const accountMongoRepository = new AccountMongoRepository()
  const dbLoadAccountByEmail = new DbLoadAccountByEmail(accountMongoRepository)
  const loadAccountByEmailController = new LoadAccountByEmailController(dbLoadAccountByEmail)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(loadAccountByEmailController, logMongoRepository)
}
