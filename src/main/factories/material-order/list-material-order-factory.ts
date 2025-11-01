import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { MaterialOrderPostgresqlRepository } from "../../../infra/db/postgresql/material-order/material-order-postgresql-repository";
import { DbListMaterialOrder } from "../../../data/usecases/list-material-order/db-list-material-order";
import { ListMaterialOrderController } from "../../../presentation/controllers/material-order/list-material-order-controller";

export const makeListMaterialOrderController = (): Controller => {
  const materialOrderPostgresqlRepository =
    new MaterialOrderPostgresqlRepository();
  const dbListMaterialOrder = new DbListMaterialOrder(
    materialOrderPostgresqlRepository
  );
  const listMaterialOrderController = new ListMaterialOrderController(
    dbListMaterialOrder
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listMaterialOrderController,
    logMongoRepository
  );
};

