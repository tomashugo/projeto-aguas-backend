import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbListOrder } from "../../../data/usecases/list-order/db-list-order";
import { ListOrderController } from "../../../presentation/controllers/order/list-order-controller";

export const makeListOrderController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbListOrder = new DbListOrder(orderPostgresqlRepository);
  const listOrderController = new ListOrderController(dbListOrder);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listOrderController, logMongoRepository);
};
