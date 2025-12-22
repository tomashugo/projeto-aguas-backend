import { type ListTeamLocations } from "../../../domain/usecases/list-team-locations";
import { type TeamLocationModel } from "../../../domain/models/team-location";
import { type ListTeamLocationsRepository } from "../../protocols/db/team-location/list-team-locations-repository";
import { type ListTeamLocationsModel } from "../../../domain/usecases/list-team-locations";

export class DbListTeamLocations implements ListTeamLocations {
  constructor(
    private readonly listTeamLocationsRepository: ListTeamLocationsRepository
  ) {}

  async list(filters: ListTeamLocationsModel): Promise<TeamLocationModel[]> {
    return await this.listTeamLocationsRepository.list(filters);
  }
}















