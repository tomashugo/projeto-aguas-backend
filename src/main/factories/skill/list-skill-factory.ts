import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { SkillPostgresqlRepository } from "../../../infra/db/postgresql/skill/skill-postgresql-repository";
import { DbListSkill } from "../../../data/usecases/list-skill/db-list-skill";
import { ListSkillController } from "../../../presentation/controllers/skill/list-skill-controller";

export const makeListSkillController = (): Controller => {
  const skillPostgresqlRepository = new SkillPostgresqlRepository();
  const dbListSkill = new DbListSkill(skillPostgresqlRepository);
  const listSkillController = new ListSkillController(dbListSkill);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listSkillController, logMongoRepository);
};
