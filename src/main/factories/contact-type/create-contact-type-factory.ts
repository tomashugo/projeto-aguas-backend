import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContactTypePostgresqlRepository } from "../../../infra/db/postgresql/contact-type/contact-type-postgresql-repository";
import { DbCreateContactType } from "../../../data/usecases/create-contact-type/db-create-contact-type";
import { CreateContactTypeController } from "../../../presentation/controllers/contact-type/create-contact-type-controller";

export const makeCreateContactTypeController = (): Controller => {
  const createContactTypePostgresqlRepository =
    new ContactTypePostgresqlRepository();
  const dbCreateContactType = new DbCreateContactType(
    createContactTypePostgresqlRepository
  );
  const createContactTypeController = new CreateContactTypeController(
    dbCreateContactType
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createContactTypeController,
    logMongoRepository
  );
};
