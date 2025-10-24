import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbLoadOrderByContract } from "../../../data/usecases/load-order-by-contract/db-load-order-by-contract";
import { LoadOrderByIdController } from "../../../presentation/controllers/app/load-order-by-id-controller";

export const makeLoadOrderByIdController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbLoadOrderByContract = new DbLoadOrderByContract(orderPostgresqlRepository);
  const loadOrderByIdController = new LoadOrderByIdController(dbLoadOrderByContract);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadOrderByIdController, logMongoRepository);
};
