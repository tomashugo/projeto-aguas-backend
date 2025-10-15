import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { SkillPostgresqlRepository } from "../../../infra/db/postgresql/skill/skill-postgresql-repository";
import { DbCreateSkill } from "../../../data/usecases/create-skill/db-create-skill";
import { CreateSkillController } from "../../../presentation/controllers/skill/create-skill-controller";

export const makeCreateSkillController = (): Controller => {
  const skillPostgresqlRepository = new SkillPostgresqlRepository();
  const dbCreateSkill = new DbCreateSkill(skillPostgresqlRepository);
  const createSkillController = new CreateSkillController(dbCreateSkill);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(createSkillController, logMongoRepository);
};
