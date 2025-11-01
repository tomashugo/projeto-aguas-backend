import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialPostgresqlRepository } from "../../../infra/db/postgresql/material/material-postgresql-repository";
import { DbListMaterial } from "../../../data/usecases/list-material/db-list-material";
import { ListMaterialController } from "../../../presentation/controllers/material/list-material-controller";

export const makeListMaterialController = (): Controller => {
  const materialPostgresqlRepository = new MaterialPostgresqlRepository();
  const dbListMaterial = new DbListMaterial(materialPostgresqlRepository);
  const listMaterialController = new ListMaterialController(dbListMaterial);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(listMaterialController, logMongoRepository);
};

