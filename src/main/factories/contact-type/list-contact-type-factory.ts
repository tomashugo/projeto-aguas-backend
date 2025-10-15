import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContactTypePostgresqlRepository } from "../../../infra/db/postgresql/contact-type/contact-type-postgresql-repository";
import { DbListContactType } from "../../../data/usecases/list-contact-type/db-list-contact-type";
import { ListContactTypeController } from "../../../presentation/controllers/contact-type/list-contact-type-controller";

export const makeListContactTypeController = (): Controller => {
  const contactTypePostgresqlRepository = new ContactTypePostgresqlRepository();
  const dbListContactType = new DbListContactType(
    contactTypePostgresqlRepository
  );
  const listContactTypeController = new ListContactTypeController(
    dbListContactType
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listContactTypeController,
    logMongoRepository
  );
};
