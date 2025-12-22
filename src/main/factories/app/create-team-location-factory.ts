import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamLocationPostgresqlRepository } from "../../../infra/db/postgresql/team-location/team-location-postgresql-repository";
import { DbCreateTeamLocation } from "../../../data/usecases/create-team-location/db-create-team-location";
import { CreateTeamLocationController } from "../../../presentation/controllers/app/create-team-location-controller";

export const makeCreateTeamLocationController = (): Controller => {
  const teamLocationPostgresqlRepository =
    new TeamLocationPostgresqlRepository();
  const dbCreateTeamLocation = new DbCreateTeamLocation(
    teamLocationPostgresqlRepository
  );
  const createTeamLocationController = new CreateTeamLocationController(
    dbCreateTeamLocation
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createTeamLocationController,
    logMongoRepository
  );
};















