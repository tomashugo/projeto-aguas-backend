import {
  type CreateTeam,
  type CreateTeamModel,
} from "../../../domain/usecases/create-team";
import { type TeamModel } from "../../../domain/models/team";
import { type CreateTeamRepository } from "../../protocols/db/team/create-team-repository";

export class DbCreateTeam implements CreateTeam {
  constructor(private readonly createTeamRepository: CreateTeamRepository) {}

  async create(team: CreateTeamModel): Promise<TeamModel> {
    return await this.createTeamRepository.create(team);
  }
}
