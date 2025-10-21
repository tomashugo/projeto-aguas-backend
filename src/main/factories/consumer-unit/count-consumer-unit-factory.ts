import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ConsumerUnitPostgresqlRepository } from "../../../infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository";
import { DbListConsumerUnit } from "../../../data/usecases/list-consumer-unit/db-list-consumer-unit";
import { CountConsumerUnitController } from "../../../presentation/controllers/consumer-unit/count-consumer-unit-controller";

export const makeCountConsumerUnitController = (): Controller => {
  const consumerUnitPostgresqlRepository =
    new ConsumerUnitPostgresqlRepository();
  const dbListConsumerUnit = new DbListConsumerUnit(
    consumerUnitPostgresqlRepository
  );
  const countConsumerUnitController = new CountConsumerUnitController(
    dbListConsumerUnit
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    countConsumerUnitController,
    logMongoRepository
  );
};
