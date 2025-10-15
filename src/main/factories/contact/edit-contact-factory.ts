import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { ContactPostgresqlRepository } from "../../../infra/db/postgresql/contact/contact-postgresql-repository";
import { DbEditContact } from "../../../data/usecases/edit-contact/db-edit-contact";
import { EditContactController } from "../../../presentation/controllers/contact/edit-contact-controller";

export const makeEditContactController = (): Controller => {
  const contactPostgresqlRepository = new ContactPostgresqlRepository();
  const dbEditContact = new DbEditContact(contactPostgresqlRepository);
  const editContactController = new EditContactController(dbEditContact);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editContactController, logMongoRepository);
};
