import { type TeamLocationModel } from "../../../../domain/models/team-location";
import { type CreateTeamLocationModel } from "../../../../domain/usecases/create-team-location";

export interface CreateTeamLocationRepository {
  create(teamLocation: CreateTeamLocationModel): Promise<TeamLocationModel>;
}















