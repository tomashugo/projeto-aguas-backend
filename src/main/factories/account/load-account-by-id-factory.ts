import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { DbLoadAccountById } from "../../../data/usecases/load-account-by-id";
import { AccountPostgresqlRepository } from "../../../infra/db/postgresql/account/account-postgresql-repository";
import { LoadAccountByIdController } from "../../../presentation/controllers/account/load-account-by-id-controller";

import { type Controller } from "../../../presentation/protocols";

export const makeLoadAccountByIdController = (): Controller => {
  const accountPostgresqlRepository = new AccountPostgresqlRepository();
  const dbLoadAccountById = new DbLoadAccountById(accountPostgresqlRepository);
  const loadAccountByIdController = new LoadAccountByIdController(
    dbLoadAccountById
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadAccountByIdController,
    logMongoRepository
  );
};
