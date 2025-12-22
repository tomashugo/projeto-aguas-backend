import { type TeamLocationModel } from "../../../../domain/models/team-location";

export interface LoadLatestTeamLocationRepository {
  loadLatest(accountId: string): Promise<TeamLocationModel | null>;
}















