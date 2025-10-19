import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceTypePostgresqlRepository } from "../../../infra/db/postgresql/service-type/service-type-postgresql-repository";
import { DbLoadServiceTypeByName } from "../../../data/usecases/load-service-type-by-name/db-load-service-type-by-name";
import { LoadServiceTypeByNameController } from "../../../presentation/controllers/service-type/load-service-type-by-name-controller";

export const makeLoadServiceTypeByNameController = (): Controller => {
  const serviceTypePostgresqlRepository = new ServiceTypePostgresqlRepository();
  const dbLoadServiceTypeByName = new DbLoadServiceTypeByName(
    serviceTypePostgresqlRepository
  );
  const loadServiceTypeByNameController = new LoadServiceTypeByNameController(
    dbLoadServiceTypeByName
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadServiceTypeByNameController,
    logMongoRepository
  );
};
