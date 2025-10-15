import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamPostgresqlRepository } from "../../../infra/db/postgresql/team/team-postgresql-repository";
import { DbLoadTeam } from "../../../data/usecases/load-team/db-load-team";
import { LoadTeamController } from "../../../presentation/controllers/team/load-team-controller";

export const makeLoadTeamController = (): Controller => {
  const teamPostgresqlRepository = new TeamPostgresqlRepository();
  const dbLoadTeam = new DbLoadTeam(teamPostgresqlRepository);
  const loadTeamController = new LoadTeamController(dbLoadTeam);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadTeamController, logMongoRepository);
};
