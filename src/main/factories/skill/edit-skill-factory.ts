import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { SkillPostgresqlRepository } from "../../../infra/db/postgresql/skill/skill-postgresql-repository";
import { DbEditSkill } from "../../../data/usecases/edit-skill/db-edit-skill";
import { EditSkillController } from "../../../presentation/controllers/skill/edit-skill-controller";

export const makeEditSkillController = (): Controller => {
  const skillPostgresqlRepository = new SkillPostgresqlRepository();
  const dbEditSkill = new DbEditSkill(skillPostgresqlRepository);
  const editSkillController = new EditSkillController(dbEditSkill);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editSkillController, logMongoRepository);
};
