import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { LocationAlarmPostgresqlRepository } from "../../../infra/db/postgresql/location-alarm/location-alarm-postgresql-repository";
import { DbListLocationAlarm } from "../../../data/usecases/list-location-alarm/db-list-location-alarm";
import { ListLocationAlarmController } from "../../../presentation/controllers/location-alarm/list-location-alarm-controller";

export const makeListLocationAlarmController = (): Controller => {
  const locationAlarmPostgresqlRepository =
    new LocationAlarmPostgresqlRepository();
  const dbListLocationAlarm = new DbListLocationAlarm(
    locationAlarmPostgresqlRepository
  );
  const listLocationAlarmController = new ListLocationAlarmController(
    dbListLocationAlarm
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    listLocationAlarmController,
    logMongoRepository
  );
};

