import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { LocationAlarmPostgresqlRepository } from "../../../infra/db/postgresql/location-alarm/location-alarm-postgresql-repository";
import { DbCreateLocationAlarm } from "../../../data/usecases/create-location-alarm/db-create-location-alarm";
import { CreateLocationAlarmController } from "../../../presentation/controllers/location-alarm/create-location-alarm-controller";

export const makeCreateLocationAlarmController = (): Controller => {
  const locationAlarmPostgresqlRepository =
    new LocationAlarmPostgresqlRepository();
  const dbCreateLocationAlarm = new DbCreateLocationAlarm(
    locationAlarmPostgresqlRepository,
    locationAlarmPostgresqlRepository,
    locationAlarmPostgresqlRepository
  );
  const createLocationAlarmController = new CreateLocationAlarmController(
    dbCreateLocationAlarm
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    createLocationAlarmController,
    logMongoRepository
  );
};

