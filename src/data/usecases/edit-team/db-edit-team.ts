import { type EditTeam } from "../../../domain/usecases/edit-team";
import { type TeamModel } from "../../../domain/models/team";
import { type EditTeamRepository } from "../../protocols/db/team/edit-team-repository";

export class DbEditTeam implements EditTeam {
  constructor(private readonly editTeamRepository: EditTeamRepository) {}

  async edit(teamData: TeamModel): Promise<TeamModel> {
    return await this.editTeamRepository.edit(teamData);
  }
}
