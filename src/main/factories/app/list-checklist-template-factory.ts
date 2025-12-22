import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbListChecklistTemplate } from "../../../data/usecases/list-checklist-template/db-list-checklist-template";
import { AppListChecklistTemplateController } from "../../../presentation/controllers/app/list-checklist-template-controller";

export const makeAppListChecklistTemplateController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbListChecklistTemplate = new DbListChecklistTemplate(
    checklistPostgresqlRepository
  );
  const appListChecklistTemplateController = new AppListChecklistTemplateController(
    dbListChecklistTemplate
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    appListChecklistTemplateController,
    logMongoRepository
  );
};



