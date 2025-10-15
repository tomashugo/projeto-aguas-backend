import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { StatusPostgresqlRepository } from "../../../infra/db/postgresql/status/status-postgresql-repository";
import { DbListStatus } from "../../../data/usecases/list-status/db-list-status";
import { ListStatusController } from "../../../presentation/controllers/status/list-status-controller";

export const makeListStatusController = (): Controller => {
  const statusPostgresqlRepository = new StatusPostgresqlRepository();
  const dbListStatus = new DbListStatus(statusPostgresqlRepository);
  const listStatusController = new ListStatusController(dbListStatus);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listStatusController, logMongoRepository);
};
