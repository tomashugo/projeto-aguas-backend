import { type LoadTeam } from "../../../domain/usecases/load-team";
import { type TeamModel } from "../../../domain/models/team";
import { type LoadTeamRepository } from "../../protocols/db/team/load-team-repository";

export class DbLoadTeam implements LoadTeam {
  constructor(private readonly loadTeamRepository: LoadTeamRepository) {}

  async load(id: string): Promise<TeamModel | null> {
    return await this.loadTeamRepository.load(id);
  }
}
