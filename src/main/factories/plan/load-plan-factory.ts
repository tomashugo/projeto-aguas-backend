import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { PlanPostgresqlRepository } from "../../../infra/db/postgresql/plan/plan-postgresql-repository";
import { DbLoadPlan } from "../../../data/usecases/load-plan/db-load-plan";
import { LoadPlanController } from "../../../presentation/controllers/plan/load-plan-controller";

export const makeLoadPlanController = (): Controller => {
  const planPostgresqlRepository = new PlanPostgresqlRepository();
  const dbLoadPlan = new DbLoadPlan(planPostgresqlRepository);
  const loadPlanController = new LoadPlanController(dbLoadPlan);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadPlanController, logMongoRepository);
};
