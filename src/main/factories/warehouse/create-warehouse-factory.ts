import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { WarehousePostgresqlRepository } from "../../../infra/db/postgresql/warehouse/warehouse-postgresql-repository";
import { DbCreateWarehouse } from "../../../data/usecases/create-warehouse/db-create-warehouse";
import { CreateWarehouseController } from "../../../presentation/controllers/warehouse/create-warehouse-controller";

export const makeCreateWarehouseController = (): Controller => {
  const warehousePostgresqlRepository = new WarehousePostgresqlRepository();
  const dbCreateWarehouse = new DbCreateWarehouse(warehousePostgresqlRepository);
  const createWarehouseController = new CreateWarehouseController(
    dbCreateWarehouse
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createWarehouseController,
    logMongoRepository
  );
};

