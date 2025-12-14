import { type TeamLocationModel } from "../models/team-location";

export interface ListLatestTeamLocationsByDate {
  listLatestByDate(date: string): Promise<TeamLocationModel[]>;
}

