import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamPostgresqlRepository } from "../../../infra/db/postgresql/team/team-postgresql-repository";
import { DbCreateTeam } from "../../../data/usecases/create-team/db-create-team";
import { CreateTeamController } from "../../../presentation/controllers/team/create-team-controller";

export const makeCreateTeamController = (): Controller => {
  const teamPostgresqlRepository = new TeamPostgresqlRepository();
  const dbCreateTeam = new DbCreateTeam(teamPostgresqlRepository);
  const createTeamController = new CreateTeamController(dbCreateTeam);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(createTeamController, logMongoRepository);
};
