import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceBasketPostgresqlRepository } from "../../../infra/db/postgresql/service-basket/service-basket-postgresql-repository";
import { DbCheckShiftStarted } from "../../../data/usecases/check-shift-started/db-check-shift-started";
import { CheckShiftStartedController } from "../../../presentation/controllers/app/check-shift-started-controller";

export const makeCheckShiftStartedController = (): Controller => {
  const serviceBasketPostgresqlRepository =
    new ServiceBasketPostgresqlRepository();
  const dbCheckShiftStarted = new DbCheckShiftStarted(
    serviceBasketPostgresqlRepository
  );
  const checkShiftStartedController = new CheckShiftStartedController(
    dbCheckShiftStarted
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    checkShiftStartedController,
    logMongoRepository
  );
};
