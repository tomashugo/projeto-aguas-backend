import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContractPostgresqlRepository } from "../../../infra/db/postgresql/contract/contract-postgresql-repository";
import { DbEditContract } from "../../../data/usecases/edit-contract/db-edit-contract";
import { EditContractController } from "../../../presentation/controllers/contract/edit-contract-controller";

export const makeEditContractController = (): Controller => {
  const contractPostgresqlRepository = new ContractPostgresqlRepository();
  const dbEditContract = new DbEditContract(contractPostgresqlRepository);
  const editContractController = new EditContractController(dbEditContract);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editContractController, logMongoRepository);
};
