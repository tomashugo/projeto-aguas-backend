import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ConsumerUnitPostgresqlRepository } from "../../../infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository";
import { DbLoadConsumerUnit } from "../../../data/usecases/load-consumer-unit/db-load-consumer-unit";
import { LoadConsumerUnitController } from "../../../presentation/controllers/consumer-unit/load-consumer-unit-controller";

export const makeLoadConsumerUnitController = (): Controller => {
  const consumerUnitPostgresqlRepository =
    new ConsumerUnitPostgresqlRepository();
  const dbLoadConsumerUnit = new DbLoadConsumerUnit(
    consumerUnitPostgresqlRepository
  );
  const loadConsumerUnitController = new LoadConsumerUnitController(
    dbLoadConsumerUnit
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadConsumerUnitController,
    logMongoRepository
  );
};
