import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { BcryptAdapter } from "../../../infra/criptography/bcrypt-adapter/bcrypt-adapter";

import { DbEditAccount } from "../../../data/usecases/edit-account";
import { AccountPostgresqlRepository } from "../../../infra/db/postgresql/account/account-postgresql-repository";
import { EditAccountController } from "../../../presentation/controllers/account/edit-account-controller";

import { type Controller } from "../../../presentation/protocols";

export const makeEditAccountController = (): Controller => {
  const salt = 12;
  const bcryptAdapter = new BcryptAdapter(salt);
  const accountPostgresqlRepository = new AccountPostgresqlRepository();
  const dbEditAccount = new DbEditAccount(
    accountPostgresqlRepository,
    bcryptAdapter
  );
  const editAccountController = new EditAccountController(dbEditAccount);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editAccountController, logMongoRepository);
};
