import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BusinessPartnerPostgresqlRepository } from "../../../infra/db/postgresql/business-partner/business-partner-postgresql-repository";
import { DbListBusinessPartner } from "../../../data/usecases/list-business-partner/db-list-business-partner";
import { ListBusinessPartnerController } from "../../../presentation/controllers/business-partner/list-business-partner-controller";

export const makeListBusinessPartnerController = (): Controller => {
  const businessPartnerPostgresqlRepository =
    new BusinessPartnerPostgresqlRepository();
  const dbListBusinessPartner = new DbListBusinessPartner(
    businessPartnerPostgresqlRepository
  );
  const listBusinessPartnerController = new ListBusinessPartnerController(
    dbListBusinessPartner
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listBusinessPartnerController,
    logMongoRepository
  );
};
