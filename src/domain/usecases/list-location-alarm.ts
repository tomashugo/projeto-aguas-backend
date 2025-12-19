import { type LocationAlarmModel } from "../models/location-alarm";

export interface ListLocationAlarmFilters {
  contractId?: string;
  accountId?: string;
  type?: "no_location" | "outdated_location" | "off_route";
  active?: boolean;
  isRead?: boolean;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface ListLocationAlarmResult {
  alarms: LocationAlarmModel[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListLocationAlarm {
  list(filters?: ListLocationAlarmFilters): Promise<ListLocationAlarmResult>;
}

