import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialOrderPostgresqlRepository } from "../../../infra/db/postgresql/material-order/material-order-postgresql-repository";
import { DbEditMaterialOrder } from "../../../data/usecases/edit-material-order/db-edit-material-order";
import { EditMaterialOrderController } from "../../../presentation/controllers/material-order/edit-material-order-controller";

export const makeEditMaterialOrderController = (): Controller => {
  const materialOrderPostgresqlRepository =
    new MaterialOrderPostgresqlRepository();
  const dbEditMaterialOrder = new DbEditMaterialOrder(
    materialOrderPostgresqlRepository
  );
  const editMaterialOrderController = new EditMaterialOrderController(
    dbEditMaterialOrder
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    editMaterialOrderController,
    logMongoRepository
  );
};







