import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";

export interface UpdateLocationAlarmRepository {
  update(locationAlarm: LocationAlarmModel): Promise<LocationAlarmModel>;
}

