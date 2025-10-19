import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { ConsumerUnitPostgresqlRepository } from "../../../infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository";
import { LoadConsumerUnitByInstallationAndContractIdController } from "../../../presentation/controllers/consumer-unit/load-consumer-unit-by-installation-and-contract-id-controller";
import { DbLoadConsumerUnitByInstallationAndContractId } from "../../../data/usecases/load-consumer-unit/db-load-consumer-unit-by-installation-and-contract-id";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";

export const makeLoadConsumerUnitByInstallationAndContractIdController =
  (): Controller => {
    const consumerUnitPostgresqlRepository =
      new ConsumerUnitPostgresqlRepository();
    const dbLoadConsumerUnitByInstallationAndContractId =
      new DbLoadConsumerUnitByInstallationAndContractId(
        consumerUnitPostgresqlRepository
      );
    const loadConsumerUnitByInstallationAndContractIdController =
      new LoadConsumerUnitByInstallationAndContractIdController(
        dbLoadConsumerUnitByInstallationAndContractId
      );
    const logMongoRepository = new LogMongoRepository();
    return new LogControllerDecorator(
      loadConsumerUnitByInstallationAndContractIdController,
      logMongoRepository
    );
  };
