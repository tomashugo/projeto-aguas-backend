import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceTypePostgresqlRepository } from "../../../infra/db/postgresql/service-type/service-type-postgresql-repository";
import { DbLoadServiceType } from "../../../data/usecases/load-service-type/db-load-service-type";
import { LoadServiceTypeController } from "../../../presentation/controllers/service-type/load-service-type-controller";

export const makeLoadServiceTypeController = (): Controller => {
  const serviceTypePostgresqlRepository = new ServiceTypePostgresqlRepository();
  const dbLoadServiceType = new DbLoadServiceType(
    serviceTypePostgresqlRepository
  );
  const loadServiceTypeController = new LoadServiceTypeController(
    dbLoadServiceType
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadServiceTypeController,
    logMongoRepository
  );
};
