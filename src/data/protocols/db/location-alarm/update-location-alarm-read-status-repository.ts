import { type LocationAlarmModel } from "../../../../domain/models/location-alarm";

export interface UpdateLocationAlarmReadStatusRepository {
  updateReadStatus(id: string, isRead: boolean): Promise<LocationAlarmModel | null>;
}

