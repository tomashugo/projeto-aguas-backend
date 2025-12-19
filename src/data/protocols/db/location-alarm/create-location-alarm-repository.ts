import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";
import { type CreateLocationAlarmModel } from "../../../../domain/usecases/create-location-alarm";

export interface CreateLocationAlarmRepository {
  create(
    locationAlarm: CreateLocationAlarmModel
  ): Promise<LocationAlarmModel>;
}

