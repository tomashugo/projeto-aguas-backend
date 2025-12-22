import { type LoadLatestTeamLocation } from "../../../domain/usecases/load-latest-team-location";
import { type TeamLocationModel } from "../../../domain/models/team-location";
import { type LoadLatestTeamLocationRepository } from "../../protocols/db/team-location/load-latest-team-location-repository";

export class DbLoadLatestTeamLocation implements LoadLatestTeamLocation {
  constructor(
    private readonly loadLatestTeamLocationRepository: LoadLatestTeamLocationRepository
  ) {}

  async loadLatest(accountId: string): Promise<TeamLocationModel | null> {
    return await this.loadLatestTeamLocationRepository.loadLatest(accountId);
  }
}















