import { type TeamLocationModel } from "../../../../domain/models/team-location";
import { type ListTeamLocationsModel } from "../../../../domain/usecases/list-team-locations";

export interface ListTeamLocationsRepository {
  list(filters: ListTeamLocationsModel): Promise<TeamLocationModel[]>;
}















