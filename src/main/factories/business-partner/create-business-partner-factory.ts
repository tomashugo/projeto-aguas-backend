import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BusinessPartnerPostgresqlRepository } from "../../../infra/db/postgresql/business-partner/business-partner-postgresql-repository";
import { DbCreateBusinessPartner } from "../../../data/usecases/create-business-partner/db-create-business-partner";
import { CreateBusinessPartnerController } from "../../../presentation/controllers/business-partner/create-business-partner-controller";

export const makeCreateBusinessPartnerController = (): Controller => {
  const businessPartnerPostgresqlRepository =
    new BusinessPartnerPostgresqlRepository();
  const dbCreateBusinessPartner = new DbCreateBusinessPartner(
    businessPartnerPostgresqlRepository
  );
  const createBusinessPartnerController = new CreateBusinessPartnerController(
    dbCreateBusinessPartner
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createBusinessPartnerController,
    logMongoRepository
  );
};
