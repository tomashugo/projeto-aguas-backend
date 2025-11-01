import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { WarehousePostgresqlRepository } from "../../../infra/db/postgresql/warehouse/warehouse-postgresql-repository";
import { DbListWarehouse } from "../../../data/usecases/list-warehouse/db-list-warehouse";
import { ListWarehouseController } from "../../../presentation/controllers/warehouse/list-warehouse-controller";

export const makeListWarehouseController = (): Controller => {
  const warehousePostgresqlRepository = new WarehousePostgresqlRepository();
  const dbListWarehouse = new DbListWarehouse(warehousePostgresqlRepository);
  const listWarehouseController = new ListWarehouseController(
    dbListWarehouse
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listWarehouseController,
    logMongoRepository
  );
};

