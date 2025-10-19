import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbLoadOrderByNumber } from "../../../data/usecases/load-order-by-number/db-load-order-by-number";
import { LoadOrderByNumberController } from "../../../presentation/controllers/order/load-order-by-number-controller";

export const makeLoadOrderByNumberController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbLoadOrderByNumber = new DbLoadOrderByNumber(
    orderPostgresqlRepository
  );
  const loadOrderByNumberController = new LoadOrderByNumberController(
    dbLoadOrderByNumber
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadOrderByNumberController,
    logMongoRepository
  );
};
