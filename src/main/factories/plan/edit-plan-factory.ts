import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { PlanPostgresqlRepository } from "../../../infra/db/postgresql/plan/plan-postgresql-repository";
import { DbEditPlan } from "../../../data/usecases/edit-plan/db-edit-plan";
import { EditPlanController } from "../../../presentation/controllers/plan/edit-plan-controller";

export const makeEditPlanController = (): Controller => {
  const planPostgresqlRepository = new PlanPostgresqlRepository();
  const dbEditPlan = new DbEditPlan(planPostgresqlRepository);
  const editPlanController = new EditPlanController(dbEditPlan);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editPlanController, logMongoRepository);
};
