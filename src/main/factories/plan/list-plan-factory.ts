import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { PlanPostgresqlRepository } from "../../../infra/db/postgresql/plan/plan-postgresql-repository";
import { DbListPlan } from "../../../data/usecases/list-plan/db-list-plan";
import { ListPlanController } from "../../../presentation/controllers/plan/list-plan-controller";

export const makeListPlanController = (): Controller => {
  const planPostgresqlRepository = new PlanPostgresqlRepository();
  const dbListPlan = new DbListPlan(planPostgresqlRepository);
  const listPlanController = new ListPlanController(dbListPlan);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listPlanController, logMongoRepository);
};
