import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialPostgresqlRepository } from "../../../infra/db/postgresql/material/material-postgresql-repository";
import { DbLoadMaterial } from "../../../data/usecases/load-material/db-load-material";
import { LoadMaterialController } from "../../../presentation/controllers/material/load-material-controller";

export const makeLoadMaterialController = (): Controller => {
  const materialPostgresqlRepository = new MaterialPostgresqlRepository();
  const dbLoadMaterial = new DbLoadMaterial(materialPostgresqlRepository);
  const loadMaterialController = new LoadMaterialController(dbLoadMaterial);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(loadMaterialController, logMongoRepository);
};

