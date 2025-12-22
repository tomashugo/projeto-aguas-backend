import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BasePostgresqlRepository } from "../../../infra/db/postgresql/base/base-postgresql-repository";
import { DbEditBase } from "../../../data/usecases/edit-base/db-edit-base";
import { EditBaseController } from "../../../presentation/controllers/base/edit-base-controller";

export const makeEditBaseController = (): Controller => {
  const editBasePostgresqlRepository = new BasePostgresqlRepository();
  const dbEditBase = new DbEditBase(editBasePostgresqlRepository);
  const editBaseController = new EditBaseController(dbEditBase);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editBaseController, logMongoRepository);
};

