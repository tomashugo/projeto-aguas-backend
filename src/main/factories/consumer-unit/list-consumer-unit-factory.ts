import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ConsumerUnitPostgresqlRepository } from "../../../infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository";
import { DbListConsumerUnit } from "../../../data/usecases/list-consumer-unit/db-list-consumer-unit";
import { ListConsumerUnitController } from "../../../presentation/controllers/consumer-unit/list-consumer-unit-controller";

export const makeListConsumerUnitController = (): Controller => {
  const consumerUnitPostgresqlRepository =
    new ConsumerUnitPostgresqlRepository();
  const dbListConsumerUnit = new DbListConsumerUnit(
    consumerUnitPostgresqlRepository
  );
  const listConsumerUnitController = new ListConsumerUnitController(
    dbListConsumerUnit
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listConsumerUnitController,
    logMongoRepository
  );
};
