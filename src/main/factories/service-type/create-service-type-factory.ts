import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceTypePostgresqlRepository } from "../../../infra/db/postgresql/service-type/service-type-postgresql-repository";
import { DbCreateServiceType } from "../../../data/usecases/create-service-type/db-create-service-type";
import { CreateServiceTypeController } from "../../../presentation/controllers/service-type/create-service-type-controller";

export const makeCreateServiceTypeController = (): Controller => {
  const serviceTypePostgresqlRepository = new ServiceTypePostgresqlRepository();
  const dbCreateServiceType = new DbCreateServiceType(
    serviceTypePostgresqlRepository
  );
  const createServiceTypeController = new CreateServiceTypeController(
    dbCreateServiceType
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createServiceTypeController,
    logMongoRepository
  );
};
