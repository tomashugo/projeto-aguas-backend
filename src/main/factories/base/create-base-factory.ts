import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BasePostgresqlRepository } from "../../../infra/db/postgresql/base/base-postgresql-repository";
import { DbCreateBase } from "../../../data/usecases/create-base/db-create-base";
import { CreateBaseController } from "../../../presentation/controllers/base/create-base-controller";

export const makeCreateBaseController = (): Controller => {
  const createBasePostgresqlRepository = new BasePostgresqlRepository();
  const dbCreateBase = new DbCreateBase(createBasePostgresqlRepository);
  const createBaseController = new CreateBaseController(dbCreateBase);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(createBaseController, logMongoRepository);
};

