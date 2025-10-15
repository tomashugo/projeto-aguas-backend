import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { BusinessPartnerPostgresqlRepository } from "../../../infra/db/postgresql/business-partner/business-partner-postgresql-repository";
import { DbEditBusinessPartner } from "../../../data/usecases/edit-business-partner/db-edit-business-partner";
import { EditBusinessPartnerController } from "../../../presentation/controllers/business-partner/edit-business-partner-controller";

export const makeEditBusinessPartnerController = (): Controller => {
  const businessPartnerPostgresqlRepository =
    new BusinessPartnerPostgresqlRepository();
  const dbEditBusinessPartner = new DbEditBusinessPartner(
    businessPartnerPostgresqlRepository
  );
  const editBusinessPartnerController = new EditBusinessPartnerController(
    dbEditBusinessPartner
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    editBusinessPartnerController,
    logMongoRepository
  );
};
