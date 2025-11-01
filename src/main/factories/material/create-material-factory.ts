import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialPostgresqlRepository } from "../../../infra/db/postgresql/material/material-postgresql-repository";
import { DbCreateMaterial } from "../../../data/usecases/create-material/db-create-material";
import { CreateMaterialController } from "../../../presentation/controllers/material/create-material-controller";

export const makeCreateMaterialController = (): Controller => {
  const materialPostgresqlRepository = new MaterialPostgresqlRepository();
  const dbCreateMaterial = new DbCreateMaterial(materialPostgresqlRepository);
  const createMaterialController = new CreateMaterialController(
    dbCreateMaterial
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createMaterialController,
    logMongoRepository
  );
};

