import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbLoadChecklistResponse } from "../../../data/usecases/load-checklist-response/db-load-checklist-response";
import { LoadChecklistResponseController } from "../../../presentation/controllers/checklist/load-checklist-response-controller";

export const makeLoadChecklistResponseController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbLoadChecklistResponse = new DbLoadChecklistResponse(
    checklistPostgresqlRepository
  );
  const loadChecklistResponseController = new LoadChecklistResponseController(
    dbLoadChecklistResponse
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadChecklistResponseController,
    logMongoRepository
  );
};



