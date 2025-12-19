import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { LocationAlarmPostgresqlRepository } from "../../../infra/db/postgresql/location-alarm/location-alarm-postgresql-repository";
import { DbLoadLocationAlarm } from "../../../data/usecases/load-location-alarm/db-load-location-alarm";
import { LoadLocationAlarmController } from "../../../presentation/controllers/location-alarm/load-location-alarm-controller";

export const makeLoadLocationAlarmController = (): Controller => {
  const locationAlarmPostgresqlRepository =
    new LocationAlarmPostgresqlRepository();
  const dbLoadLocationAlarm = new DbLoadLocationAlarm(
    locationAlarmPostgresqlRepository
  );
  const loadLocationAlarmController = new LoadLocationAlarmController(
    dbLoadLocationAlarm
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    loadLocationAlarmController,
    logMongoRepository
  );
};

