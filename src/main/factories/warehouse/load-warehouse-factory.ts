import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { WarehousePostgresqlRepository } from "../../../infra/db/postgresql/warehouse/warehouse-postgresql-repository";
import { DbLoadWarehouse } from "../../../data/usecases/load-warehouse/db-load-warehouse";
import { LoadWarehouseController } from "../../../presentation/controllers/warehouse/load-warehouse-controller";

export const makeLoadWarehouseController = (): Controller => {
  const warehousePostgresqlRepository = new WarehousePostgresqlRepository();
  const dbLoadWarehouse = new DbLoadWarehouse(warehousePostgresqlRepository);
  const loadWarehouseController = new LoadWarehouseController(dbLoadWarehouse);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadWarehouseController,
    logMongoRepository
  );
};
