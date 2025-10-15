import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { SkillPostgresqlRepository } from "../../../infra/db/postgresql/skill/skill-postgresql-repository";
import { DbLoadSkill } from "../../../data/usecases/load-skill/db-load-skill";
import { LoadSkillController } from "../../../presentation/controllers/skill/load-skill-controller";

export const makeLoadSkillController = (): Controller => {
  const skillPostgresqlRepository = new SkillPostgresqlRepository();
  const dbLoadSkill = new DbLoadSkill(skillPostgresqlRepository);
  const loadSkillController = new LoadSkillController(dbLoadSkill);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadSkillController, logMongoRepository);
};
