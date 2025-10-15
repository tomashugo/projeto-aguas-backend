import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbCreateOrder } from "../../../data/usecases/create-order/db-create-order";
import { CreateOrderController } from "../../../presentation/controllers/order/create-order-controller";

export const makeCreateOrderController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbCreateOrder = new DbCreateOrder(orderPostgresqlRepository);
  const createOrderController = new CreateOrderController(dbCreateOrder);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(createOrderController, logMongoRepository);
};
