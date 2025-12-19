export interface LocationAlarmModel {
  id: string;
  accountId: string;
  operatorName: string;
  basketIds: string[];
  teamNames: string[];
  type: "no_location" | "outdated_location" | "off_route";
  message: string;
  startedAt: Date;
  endedAt: Date | null;
  isRead: boolean;
  minutesSinceLastUpdate?: number | null;
  minDistanceFromRoutesKm?: number | null;
  contractId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

