import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContractPostgresqlRepository } from "../../../infra/db/postgresql/contract/contract-postgresql-repository";
import { DbLoadContract } from "../../../data/usecases/load-contract/db-load-contract";
import { LoadContractController } from "../../../presentation/controllers/contract/load-contract-controller";

export const makeLoadContractController = (): Controller => {
  const contractPostgresqlRepository = new ContractPostgresqlRepository();
  const dbLoadContract = new DbLoadContract(contractPostgresqlRepository);
  const loadContractController = new LoadContractController(dbLoadContract);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadContractController, logMongoRepository);
};
