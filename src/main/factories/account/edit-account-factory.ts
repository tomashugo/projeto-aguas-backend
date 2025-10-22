import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { DbEditAccount } from "../../../data/usecases/edit-account";
import { AccountPostgresqlRepository } from "../../../infra/db/postgresql/account/account-postgresql-repository";
import { EditAccountController } from "../../../presentation/controllers/account/edit-account-controller";

import { type Controller } from "../../../presentation/protocols";

export const makeEditAccountController = (): Controller => {
  const accountPostgresqlRepository = new AccountPostgresqlRepository();
  const dbEditAccount = new DbEditAccount(accountPostgresqlRepository);
  const editAccountController = new EditAccountController(dbEditAccount);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editAccountController, logMongoRepository);
};
