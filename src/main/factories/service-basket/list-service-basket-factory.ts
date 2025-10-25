import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceBasketPostgresqlRepository } from "../../../infra/db/postgresql/service-basket/service-basket-postgresql-repository";
import { DbListServiceBasket } from "../../../data/usecases/list-service-basket/db-list-service-basket";
import { ListServiceBasketController } from "../../../presentation/controllers/service-basket/list-service-basket-controller";

export const makeListServiceBasketController = (): Controller => {
  const serviceBasketPostgresqlRepository =
    new ServiceBasketPostgresqlRepository();
  const dbListServiceBasket = new DbListServiceBasket(
    serviceBasketPostgresqlRepository
  );
  const listServiceBasketController = new ListServiceBasketController(
    dbListServiceBasket
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listServiceBasketController,
    logMongoRepository
  );
};

