import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BusinessPartnerPostgresqlRepository } from "../../../infra/db/postgresql/business-partner/business-partner-postgresql-repository";
import { DbLoadBusinessPartner } from "../../../data/usecases/load-business-partner/db-load-business-partner";
import { LoadBusinessPartnerController } from "../../../presentation/controllers/business-partner/load-business-partner-controller";

export const makeLoadBusinessPartnerController = (): Controller => {
  const businessPartnerPostgresqlRepository =
    new BusinessPartnerPostgresqlRepository();
  const dbLoadBusinessPartner = new DbLoadBusinessPartner(
    businessPartnerPostgresqlRepository
  );
  const loadBusinessPartnerController = new LoadBusinessPartnerController(
    dbLoadBusinessPartner
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadBusinessPartnerController,
    logMongoRepository
  );
};
