import { type TeamLocationModel } from "../models/team-location";

export interface CreateTeamLocationModel {
  accountId: string;
  latitude: number;
  longitude: number;
  timestamp: Date;
}

export interface CreateTeamLocation {
  create(teamLocation: CreateTeamLocationModel): Promise<TeamLocationModel>;
}















