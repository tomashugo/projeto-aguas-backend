import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbLoadOrder } from "../../../data/usecases/load-order/db-load-order";
import { LoadOrderController } from "../../../presentation/controllers/order/load-order-controller";

export const makeLoadOrderController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbLoadOrder = new DbLoadOrder(orderPostgresqlRepository);
  const loadOrderController = new LoadOrderController(dbLoadOrder);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadOrderController, logMongoRepository);
};
