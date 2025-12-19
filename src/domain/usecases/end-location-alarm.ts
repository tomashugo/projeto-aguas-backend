import { type LocationAlarmModel } from "../models/location-alarm";

export interface EndLocationAlarm {
  end(id: string, endedAt?: Date): Promise<LocationAlarmModel | null>;
}

