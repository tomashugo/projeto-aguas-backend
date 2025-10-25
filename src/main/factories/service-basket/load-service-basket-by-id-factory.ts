import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceBasketPostgresqlRepository } from "../../../infra/db/postgresql/service-basket/service-basket-postgresql-repository";
import { DbLoadServiceBasket } from "../../../data/usecases/load-service-basket/db-load-service-basket";
import { LoadServiceBasketByIdController } from "../../../presentation/controllers/service-basket/load-service-basket-by-id-controller";

export const makeLoadServiceBasketByIdController = (): Controller => {
  const serviceBasketPostgresqlRepository =
    new ServiceBasketPostgresqlRepository();
  const dbLoadServiceBasket = new DbLoadServiceBasket(
    serviceBasketPostgresqlRepository
  );
  const loadServiceBasketByIdController = new LoadServiceBasketByIdController(
    dbLoadServiceBasket
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadServiceBasketByIdController,
    logMongoRepository
  );
};
