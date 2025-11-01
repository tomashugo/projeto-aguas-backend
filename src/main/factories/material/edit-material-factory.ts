import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialPostgresqlRepository } from "../../../infra/db/postgresql/material/material-postgresql-repository";
import { DbEditMaterial } from "../../../data/usecases/edit-material/db-edit-material";
import { EditMaterialController } from "../../../presentation/controllers/material/edit-material-controller";

export const makeEditMaterialController = (): Controller => {
  const materialPostgresqlRepository = new MaterialPostgresqlRepository();
  const dbEditMaterial = new DbEditMaterial(materialPostgresqlRepository);
  const editMaterialController = new EditMaterialController(dbEditMaterial);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editMaterialController, logMongoRepository);
};

