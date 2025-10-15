import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ServiceTypePostgresqlRepository } from "../../../infra/db/postgresql/service-type/service-type-postgresql-repository";
import { DbEditServiceType } from "../../../data/usecases/edit-service-type/db-edit-service-type";
import { EditServiceTypeController } from "../../../presentation/controllers/service-type/edit-service-type-controller";

export const makeEditServiceTypeController = (): Controller => {
  const serviceTypePostgresqlRepository = new ServiceTypePostgresqlRepository();
  const dbEditServiceType = new DbEditServiceType(
    serviceTypePostgresqlRepository
  );
  const editServiceTypeController = new EditServiceTypeController(
    dbEditServiceType
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    editServiceTypeController,
    logMongoRepository
  );
};
