import {
  type CreateTeamLocation,
  type CreateTeamLocationModel,
} from "../../../domain/usecases/create-team-location";
import { type TeamLocationModel } from "../../../domain/models/team-location";
import { type CreateTeamLocationRepository } from "../../protocols/db/team-location/create-team-location-repository";

export class DbCreateTeamLocation implements CreateTeamLocation {
  constructor(
    private readonly createTeamLocationRepository: CreateTeamLocationRepository
  ) {}

  async create(
    teamLocation: CreateTeamLocationModel
  ): Promise<TeamLocationModel> {
    return await this.createTeamLocationRepository.create(teamLocation);
  }
}















