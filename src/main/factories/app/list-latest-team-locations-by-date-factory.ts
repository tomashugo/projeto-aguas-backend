import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamLocationPostgresqlRepository } from "../../../infra/db/postgresql/team-location/team-location-postgresql-repository";
import { DbListLatestTeamLocationsByDate } from "../../../data/usecases/list-latest-team-locations-by-date/db-list-latest-team-locations-by-date";
import { ListLatestTeamLocationsByDateController } from "../../../presentation/controllers/app/list-latest-team-locations-by-date-controller";

export const makeListLatestTeamLocationsByDateController =
  (): Controller => {
    const teamLocationPostgresqlRepository =
      new TeamLocationPostgresqlRepository();
    const dbListLatestTeamLocationsByDate =
      new DbListLatestTeamLocationsByDate(teamLocationPostgresqlRepository);
    const listLatestTeamLocationsByDateController =
      new ListLatestTeamLocationsByDateController(
        dbListLatestTeamLocationsByDate
      );
    const logMongoRepository = new LogMongoRepository();
    return new LogControllerDecorator(
      listLatestTeamLocationsByDateController,
      logMongoRepository
    );
  };

