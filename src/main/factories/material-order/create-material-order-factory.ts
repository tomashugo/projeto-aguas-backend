import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialOrderPostgresqlRepository } from "../../../infra/db/postgresql/material-order/material-order-postgresql-repository";
import { DbCreateMaterialOrder } from "../../../data/usecases/create-material-order/db-create-material-order";
import { CreateMaterialOrderController } from "../../../presentation/controllers/material-order/create-material-order-controller";

export const makeCreateMaterialOrderController = (): Controller => {
  const materialOrderPostgresqlRepository =
    new MaterialOrderPostgresqlRepository();
  const dbCreateMaterialOrder = new DbCreateMaterialOrder(
    materialOrderPostgresqlRepository
  );
  const createMaterialOrderController = new CreateMaterialOrderController(
    dbCreateMaterialOrder
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createMaterialOrderController,
    logMongoRepository
  );
};







