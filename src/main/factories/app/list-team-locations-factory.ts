import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamLocationPostgresqlRepository } from "../../../infra/db/postgresql/team-location/team-location-postgresql-repository";
import { DbListTeamLocations } from "../../../data/usecases/list-team-locations/db-list-team-locations";
import { ListTeamLocationsController } from "../../../presentation/controllers/app/list-team-locations-controller";

export const makeListTeamLocationsController = (): Controller => {
  const teamLocationPostgresqlRepository =
    new TeamLocationPostgresqlRepository();
  const dbListTeamLocations = new DbListTeamLocations(
    teamLocationPostgresqlRepository
  );
  const listTeamLocationsController = new ListTeamLocationsController(
    dbListTeamLocations
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listTeamLocationsController,
    logMongoRepository
  );
};















