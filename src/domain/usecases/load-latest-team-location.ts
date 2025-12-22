import { type TeamLocationModel } from "../models/team-location";

export interface LoadLatestTeamLocation {
  loadLatest(accountId: string): Promise<TeamLocationModel | null>;
}















