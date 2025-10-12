import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContractPostgresqlRepository } from "../../../infra/db/postgresql/contract/contract-postgresql-repository";
import { DbListContract } from "../../../data/usecases/list-contract/db-list-contract";
import { ListContractController } from "../../../presentation/controllers/contract/list-contract-controller";

export const makeListContractController = (): Controller => {
  const contractPostgresqlRepository = new ContractPostgresqlRepository();
  const dbListContract = new DbListContract(contractPostgresqlRepository);
  const listContractController = new ListContractController(dbListContract);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listContractController, logMongoRepository);
};
