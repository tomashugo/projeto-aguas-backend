import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceTypePostgresqlRepository } from "../../../infra/db/postgresql/service-type/service-type-postgresql-repository";
import { DbListServiceType } from "../../../data/usecases/list-service-type/db-list-service-type";
import { ListServiceTypeController } from "../../../presentation/controllers/service-type/list-service-type-controller";

export const makeListServiceTypeController = (): Controller => {
  const serviceTypePostgresqlRepository = new ServiceTypePostgresqlRepository();
  const dbListServiceType = new DbListServiceType(
    serviceTypePostgresqlRepository
  );
  const listServiceTypeController = new ListServiceTypeController(
    dbListServiceType
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listServiceTypeController,
    logMongoRepository
  );
};
