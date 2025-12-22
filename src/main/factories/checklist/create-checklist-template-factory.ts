import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbCreateChecklistTemplate } from "../../../data/usecases/create-checklist-template/db-create-checklist-template";
import { CreateChecklistTemplateController } from "../../../presentation/controllers/checklist/create-checklist-template-controller";

export const makeCreateChecklistTemplateController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbCreateChecklistTemplate = new DbCreateChecklistTemplate(
    checklistPostgresqlRepository
  );
  const createChecklistTemplateController = new CreateChecklistTemplateController(
    dbCreateChecklistTemplate
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createChecklistTemplateController,
    logMongoRepository
  );
};



