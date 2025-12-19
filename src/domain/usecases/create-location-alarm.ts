import { type LocationAlarmModel } from "../models/location-alarm";

export interface CreateLocationAlarmModel {
  accountId: string;
  operatorName: string;
  basketIds: string[];
  teamNames: string[];
  type: "no_location" | "outdated_location" | "off_route";
  message: string;
  startedAt: Date;
  endedAt?: Date | null;
  isRead?: boolean;
  minutesSinceLastUpdate?: number | null;
  minDistanceFromRoutesKm?: number | null;
  contractId?: string | null;
}

export interface CreateLocationAlarm {
  create(
    locationAlarmData: CreateLocationAlarmModel
  ): Promise<LocationAlarmModel>;
}

