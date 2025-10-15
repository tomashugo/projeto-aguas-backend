import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamPostgresqlRepository } from "../../../infra/db/postgresql/team/team-postgresql-repository";
import { DbEditTeam } from "../../../data/usecases/edit-team/db-edit-team";
import { EditTeamController } from "../../../presentation/controllers/team/edit-team-controller";

export const makeEditTeamController = (): Controller => {
  const teamPostgresqlRepository = new TeamPostgresqlRepository();
  const dbEditTeam = new DbEditTeam(teamPostgresqlRepository);
  const editTeamController = new EditTeamController(dbEditTeam);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editTeamController, logMongoRepository);
};
