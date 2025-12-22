import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbListChecklistResponse } from "../../../data/usecases/list-checklist-response/db-list-checklist-response";
import { ListChecklistResponseController } from "../../../presentation/controllers/checklist/list-checklist-response-controller";

export const makeListChecklistResponseController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbListChecklistResponse = new DbListChecklistResponse(
    checklistPostgresqlRepository
  );
  const listChecklistResponseController = new ListChecklistResponseController(
    dbListChecklistResponse
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listChecklistResponseController,
    logMongoRepository
  );
};



