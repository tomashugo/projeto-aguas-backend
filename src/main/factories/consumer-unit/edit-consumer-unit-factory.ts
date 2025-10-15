import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ConsumerUnitPostgresqlRepository } from "../../../infra/db/postgresql/consumer-unit/consumer-unit-postgresql-repository";
import { DbEditConsumerUnit } from "../../../data/usecases/edit-consumer-unit/db-edit-consumer-unit";
import { EditConsumerUnitController } from "../../../presentation/controllers/consumer-unit/edit-consumer-unit-controller";

export const makeEditConsumerUnitController = (): Controller => {
  const consumerUnitPostgresqlRepository =
    new ConsumerUnitPostgresqlRepository();
  const dbEditConsumerUnit = new DbEditConsumerUnit(
    consumerUnitPostgresqlRepository
  );
  const editConsumerUnitController = new EditConsumerUnitController(
    dbEditConsumerUnit
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    editConsumerUnitController,
    logMongoRepository
  );
};
