import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamPostgresqlRepository } from "../../../infra/db/postgresql/team/team-postgresql-repository";
import { DbListTeam } from "../../../data/usecases/list-team/db-list-team";
import { ListTeamController } from "../../../presentation/controllers/team/list-team-controller";

export const makeListTeamController = (): Controller => {
  const teamPostgresqlRepository = new TeamPostgresqlRepository();
  const dbListTeam = new DbListTeam(teamPostgresqlRepository);
  const listTeamController = new ListTeamController(dbListTeam);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listTeamController, logMongoRepository);
};
