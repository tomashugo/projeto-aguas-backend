import { type ListTeam } from "../../../domain/usecases/list-team";
import { type TeamModel } from "../../../domain/models/team";
import { type ListTeamRepository } from "../../protocols/db/team/list-team-repository";

export class DbListTeam implements ListTeam {
  constructor(private readonly listTeamRepository: ListTeamRepository) {}

  async list(contractId?: string): Promise<TeamModel[]> {
    return await this.listTeamRepository.list(contractId);
  }
}
