import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BasePostgresqlRepository } from "../../../infra/db/postgresql/base/base-postgresql-repository";
import { DbDeleteBase } from "../../../data/usecases/delete-base/db-delete-base";
import { DeleteBaseController } from "../../../presentation/controllers/base/delete-base-controller";

export const makeDeleteBaseController = (): Controller => {
  const deleteBasePostgresqlRepository = new BasePostgresqlRepository();
  const dbDeleteBase = new DbDeleteBase(deleteBasePostgresqlRepository);
  const deleteBaseController = new DeleteBaseController(dbDeleteBase);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(deleteBaseController, logMongoRepository);
};

