import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { TeamPostgresqlRepository } from "../../../infra/db/postgresql/team/team-postgresql-repository";
import { ServiceTypePostgresqlRepository } from "../../../infra/db/postgresql/service-type/service-type-postgresql-repository";
import { DbRouteMultiSkill } from "../../../data/usecases/route-multi-skill/db-route-multi-skill";
import { RouteMultiSkillController } from "../../../presentation/controllers/route/route-multi-skill-controller";

export const makeRouteMultiSkillController = (): Controller => {
  const teamPostgresqlRepository = new TeamPostgresqlRepository();
  const serviceTypePostgresqlRepository = new ServiceTypePostgresqlRepository();
  const dbRouteMultiSkill = new DbRouteMultiSkill(
    teamPostgresqlRepository,
    serviceTypePostgresqlRepository
  );
  const routeMultiSkillController = new RouteMultiSkillController(
    dbRouteMultiSkill
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    routeMultiSkillController,
    logMongoRepository
  );
};
