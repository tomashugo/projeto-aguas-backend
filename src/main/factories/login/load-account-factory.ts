import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { DbLoadAccountByEmail } from '../../../data/usecases/load-account/db-load-account-by-access-token'
import { AccountPostgresqlRepository } from '../../../infra/db/postgresql/account/account-postgresql-repository'
import { LoadAccountByEmailController } from '../../../presentation/controllers/login/load-account-by-access-token-controller'

import { type Controller } from '../../../presentation/protocols'

export const makeLoadAccountController = (): Controller => {
  const accountPostgresqlRepository = new AccountPostgresqlRepository()
  const dbLoadAccountByEmail = new DbLoadAccountByEmail(accountPostgresqlRepository)
  const loadAccountByEmailController = new LoadAccountByEmailController(dbLoadAccountByEmail)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(loadAccountByEmailController, logMongoRepository)
}
