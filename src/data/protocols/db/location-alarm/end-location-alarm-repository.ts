import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";

export interface EndLocationAlarmRepository {
  end(id: string, endedAt: Date): Promise<LocationAlarmModel | null>;
}

