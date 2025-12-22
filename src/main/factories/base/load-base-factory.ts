import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BasePostgresqlRepository } from "../../../infra/db/postgresql/base/base-postgresql-repository";
import { DbLoadBase } from "../../../data/usecases/load-base/db-load-base";
import { LoadBaseController } from "../../../presentation/controllers/base/load-base-controller";

export const makeLoadBaseController = (): Controller => {
  const loadBasePostgresqlRepository = new BasePostgresqlRepository();
  const dbLoadBase = new DbLoadBase(loadBasePostgresqlRepository);
  const loadBaseController = new LoadBaseController(dbLoadBase);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadBaseController, logMongoRepository);
};

