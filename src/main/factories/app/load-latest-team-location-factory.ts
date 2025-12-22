import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamLocationPostgresqlRepository } from "../../../infra/db/postgresql/team-location/team-location-postgresql-repository";
import { DbLoadLatestTeamLocation } from "../../../data/usecases/load-latest-team-location/db-load-latest-team-location";
import { LoadLatestTeamLocationController } from "../../../presentation/controllers/app/load-latest-team-location-controller";

export const makeLoadLatestTeamLocationController = (): Controller => {
  const teamLocationPostgresqlRepository =
    new TeamLocationPostgresqlRepository();
  const dbLoadLatestTeamLocation = new DbLoadLatestTeamLocation(
    teamLocationPostgresqlRepository
  );
  const loadLatestTeamLocationController =
    new LoadLatestTeamLocationController(dbLoadLatestTeamLocation);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadLatestTeamLocationController,
    logMongoRepository
  );
};















