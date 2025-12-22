import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbDeleteChecklistTemplate } from "../../../data/usecases/delete-checklist-template/db-delete-checklist-template";
import { DeleteChecklistTemplateController } from "../../../presentation/controllers/checklist/delete-checklist-template-controller";

export const makeDeleteChecklistTemplateController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbDeleteChecklistTemplate = new DbDeleteChecklistTemplate(
    checklistPostgresqlRepository
  );
  const deleteChecklistTemplateController = new DeleteChecklistTemplateController(
    dbDeleteChecklistTemplate
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    deleteChecklistTemplateController,
    logMongoRepository
  );
};



