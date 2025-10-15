import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContactPostgresqlRepository } from "../../../infra/db/postgresql/contact/contact-postgresql-repository";
import { DbListContact } from "../../../data/usecases/list-contact/db-list-contact";
import { ListContactController } from "../../../presentation/controllers/contact/list-contact-controller";

export const makeListContactController = (): Controller => {
  const listContactPostgresqlRepository = new ContactPostgresqlRepository();
  const dbListContact = new DbListContact(listContactPostgresqlRepository);
  const listContactController = new ListContactController(dbListContact);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listContactController, logMongoRepository);
};
