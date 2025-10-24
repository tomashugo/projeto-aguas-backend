import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbNiOrder } from "../../../data/usecases/ni-order/db-ni-order";
import { NiOrderController } from "../../../presentation/controllers/order/ni-order-controller";

export const makeNiOrderController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbNiOrder = new DbNiOrder(orderPostgresqlRepository);
  const niOrderController = new NiOrderController(dbNiOrder);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(niOrderController, logMongoRepository);
};
