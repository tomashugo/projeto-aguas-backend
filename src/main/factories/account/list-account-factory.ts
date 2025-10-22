import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { DbListAccount } from "../../../data/usecases/list-account";
import { AccountPostgresqlRepository } from "../../../infra/db/postgresql/account/account-postgresql-repository";
import { ListAccountController } from "../../../presentation/controllers/account/list-account-controller";

import { type Controller } from "../../../presentation/protocols";

export const makeListAccountController = (): Controller => {
  const accountPostgresqlRepository = new AccountPostgresqlRepository();
  const dbListAccount = new DbListAccount(accountPostgresqlRepository);
  const listAccountController = new ListAccountController(dbListAccount);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listAccountController, logMongoRepository);
};
