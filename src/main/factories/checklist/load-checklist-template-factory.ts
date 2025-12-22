import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbLoadChecklistTemplate } from "../../../data/usecases/load-checklist-template/db-load-checklist-template";
import { LoadChecklistTemplateController } from "../../../presentation/controllers/checklist/load-checklist-template-controller";

export const makeLoadChecklistTemplateController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbLoadChecklistTemplate = new DbLoadChecklistTemplate(
    checklistPostgresqlRepository
  );
  const loadChecklistTemplateController = new LoadChecklistTemplateController(
    dbLoadChecklistTemplate
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadChecklistTemplateController,
    logMongoRepository
  );
};



