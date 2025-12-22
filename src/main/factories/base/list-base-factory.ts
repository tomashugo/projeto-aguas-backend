import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BasePostgresqlRepository } from "../../../infra/db/postgresql/base/base-postgresql-repository";
import { DbListBase } from "../../../data/usecases/list-base/db-list-base";
import { ListBaseController } from "../../../presentation/controllers/base/list-base-controller";

export const makeListBaseController = (): Controller => {
  const listBasePostgresqlRepository = new BasePostgresqlRepository();
  const dbListBase = new DbListBase(listBasePostgresqlRepository);
  const listBaseController = new ListBaseController(dbListBase);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listBaseController, logMongoRepository);
};

