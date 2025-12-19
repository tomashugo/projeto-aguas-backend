import { type LocationAlarmModel } from "../models/location-alarm";

export interface LoadLocationAlarm {
  load(id: string): Promise<LocationAlarmModel | null>;
}

