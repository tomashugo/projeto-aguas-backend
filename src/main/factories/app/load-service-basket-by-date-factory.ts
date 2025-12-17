import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceBasketPostgresqlRepository } from "../../../infra/db/postgresql/service-basket/service-basket-postgresql-repository";
import { DbLoadServiceBasketByAccountAndDate } from "../../../data/usecases/load-service-basket/db-load-service-basket-by-account-and-date";
import { LoadServiceBasketByDateController } from "../../../presentation/controllers/app/load-service-basket-by-date-controller";

export const makeLoadServiceBasketByDateController = (): Controller => {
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
  const loadServiceBasketByDateController =
    new LoadServiceBasketByDateController(dbLoadServiceBasketByAccountAndDate);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadServiceBasketByDateController,
    logMongoRepository
  );
};
