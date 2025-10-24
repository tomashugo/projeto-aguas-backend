import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { OrderPostgresqlRepository } from "../../../infra/db/postgresql/order/order-postgresql-repository";
import { DbLoadBdi } from "../../../data/usecases/load-bdi/db-load-bdi";
import { LoadBdiController } from "../../../presentation/controllers/app/load-bdi-controller";

export const makeLoadBdiController = (): Controller => {
  const orderPostgresqlRepository = new OrderPostgresqlRepository();
  const dbLoadBdi = new DbLoadBdi(orderPostgresqlRepository);
  const loadBdiController = new LoadBdiController(dbLoadBdi);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadBdiController, logMongoRepository);
};
