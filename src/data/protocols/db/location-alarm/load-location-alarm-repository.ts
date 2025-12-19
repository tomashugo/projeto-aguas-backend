import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";

export interface LoadLocationAlarmRepository {
  load(id: string): Promise<LocationAlarmModel | null>;
}

