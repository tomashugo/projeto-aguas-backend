import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";
import { ChecklistPostgresqlRepository } from "../../../infra/db/postgresql/checklist/checklist-postgresql-repository";
import { DbCreateChecklistResponse } from "../../../data/usecases/create-checklist-response/db-create-checklist-response";
import { AppCreateChecklistResponseController } from "../../../presentation/controllers/app/create-checklist-response-controller";

export const makeAppCreateChecklistResponseController = (): Controller => {
  const checklistPostgresqlRepository = new ChecklistPostgresqlRepository();
  const dbCreateChecklistResponse = new DbCreateChecklistResponse(
    checklistPostgresqlRepository
  );
  const appCreateChecklistResponseController = new AppCreateChecklistResponseController(
    dbCreateChecklistResponse
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    appCreateChecklistResponseController,
    logMongoRepository
  );
};



