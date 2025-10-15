import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { StatusPostgresqlRepository } from "../../../infra/db/postgresql/status/status-postgresql-repository";
import { DbCreateStatus } from "../../../data/usecases/create-status/db-create-status";
import { CreateStatusController } from "../../../presentation/controllers/status/create-status-controller";

export const makeCreateStatusController = (): Controller => {
  const statusPostgresqlRepository = new StatusPostgresqlRepository();
  const dbCreateStatus = new DbCreateStatus(statusPostgresqlRepository);
  const createStatusController = new CreateStatusController(dbCreateStatus);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(createStatusController, logMongoRepository);
};
