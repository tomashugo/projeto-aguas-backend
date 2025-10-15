import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ConsumerUnitPostgresqlRepository } from "../../../infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository";
import { DbCreateConsumerUnit } from "../../../data/usecases/create-consumer-unit/db-create-consumer-unit";
import { CreateConsumerUnitController } from "../../../presentation/controllers/consumer-unit/create-consumer-unit-controller";

export const makeCreateConsumerUnitController = (): Controller => {
  const consumerUnitPostgresqlRepository =
    new ConsumerUnitPostgresqlRepository();
  const dbCreateConsumerUnit = new DbCreateConsumerUnit(
    consumerUnitPostgresqlRepository
  );
  const createConsumerUnitController = new CreateConsumerUnitController(
    dbCreateConsumerUnit
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createConsumerUnitController,
    logMongoRepository
  );
};
