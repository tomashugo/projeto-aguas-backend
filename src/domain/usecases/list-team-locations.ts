import { type TeamLocationModel } from "../models/team-location";

export interface ListTeamLocationsModel {
  accountId: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}

export interface ListTeamLocations {
  list(filters: ListTeamLocationsModel): Promise<TeamLocationModel[]>;
}















