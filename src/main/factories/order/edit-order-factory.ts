import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbEditOrder } from "../../../data/usecases/edit-order/db-edit-order";
import { EditOrderController } from "../../../presentation/controllers/order/edit-order-controller";

export const makeEditOrderController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbEditOrder = new DbEditOrder(orderPostgresqlRepository);
  const editOrderController = new EditOrderController(dbEditOrder);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editOrderController, logMongoRepository);
};
