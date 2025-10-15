import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { StatusPostgresqlRepository } from "../../../infra/db/postgresql/status/status-postgresql-repository";
import { DbEditStatus } from "../../../data/usecases/edit-status/db-edit-status";
import { EditStatusController } from "../../../presentation/controllers/status/edit-status-controller";

export const makeEditStatusController = (): Controller => {
  const statusPostgresqlRepository = new StatusPostgresqlRepository();
  const dbEditStatus = new DbEditStatus(statusPostgresqlRepository);
  const editStatusController = new EditStatusController(dbEditStatus);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editStatusController, logMongoRepository);
};
