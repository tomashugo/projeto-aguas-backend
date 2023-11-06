import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadAccountByAccessToken } from '../../../data/usecases/load-account/db-load-account-by-access-token'
import { AccountMongoRepository } from '../../../infra/db/mongodb/account/account-mongo-repository'
import { LoadAccountByAccessTokenController } from '../../../presentation/controllers/login/load-account-by-access-token-controller'

import { type Controller } from '../../../presentation/protocols'

export const makeLoadAccountByAccessTokenController = (): Controller => {
  const accountMongoRepository = new AccountMongoRepository()
  const dbLoadAccountByAccessToken = new DbLoadAccountByAccessToken(accountMongoRepository)
  const loadAccountByAccessTokenController = new LoadAccountByAccessTokenController(dbLoadAccountByAccessToken)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(loadAccountByAccessTokenController, logMongoRepository)
}
