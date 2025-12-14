import { type TeamLocationModel } from "../../../../domain/models/team-location";

export interface ListLatestTeamLocationsByDateRepository {
  listLatestByDate(date: string): Promise<TeamLocationModel[]>;
}

