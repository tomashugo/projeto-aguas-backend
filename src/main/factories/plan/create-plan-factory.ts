import { LogMongoRepository } from '../../../infra/db/mongodb/log/log-mongo-repository'
import { LogControllerDecorator } from '../../decorators/log-controller-decorator'

import { type Controller } from '../../../presentation/protocols'
import { PlanPostgresqlRepository } from '../../../infra/db/postgresql/plan/plan-postgresql-repository'
import { DbCreatePlan } from '../../../data/usecases/create-plan/db-create-plan'
import { CreatePlanController } from '../../../presentation/controllers/plan/create-plan-controller'

export const makeCreatePlanController = (): Controller => {
  const createPlanPostgresqlRepository = new PlanPostgresqlRepository()
  const dbCreatePlan = new DbCreatePlan(createPlanPostgresqlRepository)
  const createPlanController = new CreatePlanController(dbCreatePlan)
  const logMongoRepository = new LogMongoRepository()
  return new LogControllerDecorator(createPlanController, logMongoRepository)
}
