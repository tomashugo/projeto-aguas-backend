import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { LocationAlarmPostgresqlRepository } from "../../../infra/db/postgresql/location-alarm/location-alarm-postgresql-repository";
import { DbEndLocationAlarm } from "../../../data/usecases/end-location-alarm/db-end-location-alarm";
import { EndLocationAlarmController } from "../../../presentation/controllers/location-alarm/end-location-alarm-controller";

export const makeEndLocationAlarmController = (): Controller => {
  const locationAlarmPostgresqlRepository =
    new LocationAlarmPostgresqlRepository();
  const dbEndLocationAlarm = new DbEndLocationAlarm(
    locationAlarmPostgresqlRepository
  );
  const endLocationAlarmController = new EndLocationAlarmController(
    dbEndLocationAlarm
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    endLocationAlarmController,
    logMongoRepository
  );
};

