import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbFinalizeOrder } from "../../../data/usecases/finalize-order/db-finalize-order";
import { FinalizeOrderController } from "../../../presentation/controllers/order/finalize-order-controller";

export const makeFinalizeOrderController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbFinalizeOrder = new DbFinalizeOrder(orderPostgresqlRepository);
  const finalizeOrderController = new FinalizeOrderController(dbFinalizeOrder);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    finalizeOrderController,
    logMongoRepository
  );
};
