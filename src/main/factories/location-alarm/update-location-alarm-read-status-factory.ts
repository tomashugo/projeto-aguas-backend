import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { LocationAlarmPostgresqlRepository } from "../../../infra/db/postgresql/location-alarm/location-alarm-postgresql-repository";
import { DbUpdateLocationAlarmReadStatus } from "../../../data/usecases/update-location-alarm-read-status/db-update-location-alarm-read-status";
import { UpdateLocationAlarmReadStatusController } from "../../../presentation/controllers/location-alarm/update-location-alarm-read-status-controller";

export const makeUpdateLocationAlarmReadStatusController = (): Controller => {
  const locationAlarmPostgresqlRepository =
    new LocationAlarmPostgresqlRepository();
  const dbUpdateLocationAlarmReadStatus = new DbUpdateLocationAlarmReadStatus(
    locationAlarmPostgresqlRepository
  );
  const updateLocationAlarmReadStatusController =
    new UpdateLocationAlarmReadStatusController(dbUpdateLocationAlarmReadStatus);
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    updateLocationAlarmReadStatusController,
    logMongoRepository
  );
};

