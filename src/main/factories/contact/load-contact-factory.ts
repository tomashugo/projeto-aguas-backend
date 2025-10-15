import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContactPostgresqlRepository } from "../../../infra/db/postgresql/contact/contact-postgresql-repository";
import { DbLoadContact } from "../../../data/usecases/load-contact/db-load-contact";
import { LoadContactController } from "../../../presentation/controllers/contact/load-contact-controller";

export const makeLoadContactController = (): Controller => {
  const contactPostgresqlRepository = new ContactPostgresqlRepository();
  const dbLoadContact = new DbLoadContact(contactPostgresqlRepository);
  const loadContactController = new LoadContactController(dbLoadContact);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadContactController, logMongoRepository);
};
