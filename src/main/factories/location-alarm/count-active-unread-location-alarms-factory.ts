import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";

import { type Controller } from "../../../presentation/protocols";
import { LocationAlarmPostgresqlRepository } from "../../../infra/db/postgresql/location-alarm/location-alarm-postgresql-repository";
import { DbCountActiveUnreadLocationAlarms } from "../../../data/usecases/count-active-unread-location-alarms/db-count-active-unread-location-alarms";
import { CountActiveUnreadLocationAlarmsController } from "../../../presentation/controllers/location-alarm/count-active-unread-location-alarms-controller";

export const makeCountActiveUnreadLocationAlarmsController = (): Controller => {
  const locationAlarmPostgresqlRepository =
    new LocationAlarmPostgresqlRepository();
  const dbCountActiveUnreadLocationAlarms =
    new DbCountActiveUnreadLocationAlarms(locationAlarmPostgresqlRepository);
  const countActiveUnreadLocationAlarmsController =
    new CountActiveUnreadLocationAlarmsController(
      dbCountActiveUnreadLocationAlarms
    );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    countActiveUnreadLocationAlarmsController,
    logMongoRepository
  );
};

