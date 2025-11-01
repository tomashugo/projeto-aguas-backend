import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { WarehousePostgresqlRepository } from "../../../infra/db/postgresql/warehouse/warehouse-postgresql-repository";
import { DbEditWarehouse } from "../../../data/usecases/edit-warehouse/db-edit-warehouse";
import { EditWarehouseController } from "../../../presentation/controllers/warehouse/edit-warehouse-controller";

export const makeEditWarehouseController = (): Controller => {
  const warehousePostgresqlRepository = new WarehousePostgresqlRepository();
  const dbEditWarehouse = new DbEditWarehouse(warehousePostgresqlRepository);
  const editWarehouseController = new EditWarehouseController(dbEditWarehouse);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(editWarehouseController, logMongoRepository);
};

