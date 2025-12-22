import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbDeleteChecklistTemplateField } from "../../../data/usecases/delete-checklist-template-field/db-delete-checklist-template-field";
import { DeleteChecklistTemplateFieldController } from "../../../presentation/controllers/checklist/delete-checklist-template-field-controller";

export const makeDeleteChecklistTemplateFieldController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbDeleteChecklistTemplateField = new DbDeleteChecklistTemplateField(
    checklistPostgresqlRepository
  );
  const deleteChecklistTemplateFieldController =
    new DeleteChecklistTemplateFieldController(dbDeleteChecklistTemplateField);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    deleteChecklistTemplateFieldController,
    logMongoRepository
  );
};



