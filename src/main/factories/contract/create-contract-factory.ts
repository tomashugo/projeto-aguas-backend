import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContractPostgresqlRepository } from "../../../infra/db/postgresql/contract/contract-postgresql-repository";
import { DbCreateContract } from "../../../data/usecases/create-contract/db-create-contract";
import { CreateContractController } from "../../../presentation/controllers/contract/create-contract-controller";

export const makeCreateContractController = (): Controller => {
  const createContractPostgresqlRepository = new ContractPostgresqlRepository();
  const dbCreateContract = new DbCreateContract(
    createContractPostgresqlRepository
  );
  const createContractController = new CreateContractController(
    dbCreateContract
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createContractController,
    logMongoRepository
  );
};
