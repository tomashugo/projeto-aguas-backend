import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbEditChecklistTemplate } from "../../../data/usecases/edit-checklist-template/db-edit-checklist-template";
import { EditChecklistTemplateController } from "../../../presentation/controllers/checklist/edit-checklist-template-controller";

export const makeEditChecklistTemplateController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbEditChecklistTemplate = new DbEditChecklistTemplate(
    checklistPostgresqlRepository
  );
  const editChecklistTemplateController = new EditChecklistTemplateController(
    dbEditChecklistTemplate
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    editChecklistTemplateController,
    logMongoRepository
  );
};



