import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { StatusPostgresqlRepository } from "../../../infra/db/postgresql/status/status-postgresql-repository";
import { DbLoadStatus } from "../../../data/usecases/load-status/db-load-status";
import { LoadStatusController } from "../../../presentation/controllers/status/load-status-controller";

export const makeLoadStatusController = (): Controller => {
  const statusPostgresqlRepository = new StatusPostgresqlRepository();
  const dbLoadStatus = new DbLoadStatus(statusPostgresqlRepository);
  const loadStatusController = new LoadStatusController(dbLoadStatus);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadStatusController, logMongoRepository);
};
