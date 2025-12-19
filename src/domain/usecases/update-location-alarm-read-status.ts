import { type LocationAlarmModel } from "../models/location-alarm";

export interface UpdateLocationAlarmReadStatus {
  updateReadStatus(id: string, isRead: boolean): Promise<LocationAlarmModel | null>;
}

