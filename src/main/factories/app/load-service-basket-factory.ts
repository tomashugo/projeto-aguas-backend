import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceBasketPostgresqlRepository } from "../../../infra/db/postgresql/service-basket/service-basket-postgresql-repository";
import { DbLoadServiceBasketByAccountAndDate } from "../../../data/usecases/load-service-basket/db-load-service-basket-by-account-and-date";
import { LoadServiceBasketController } from "../../../presentation/controllers/app/load-service-basket-controller";

export const makeLoadServiceBasketController = (): Controller => {
  const serviceBasketPostgresqlRepository =
    new ServiceBasketPostgresqlRepository();
  const dbLoadServiceBasketByAccountAndDate =
    new DbLoadServiceBasketByAccountAndDate(
      serviceBasketPostgresqlRepository,
      serviceBasketPostgresqlRepository,
      serviceBasketPostgresqlRepository,
      serviceBasketPostgresqlRepository,
      serviceBasketPostgresqlRepository
    );
  const loadServiceBasketController = new LoadServiceBasketController(
    dbLoadServiceBasketByAccountAndDate
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadServiceBasketController,
    logMongoRepository
  );
};
