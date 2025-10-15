import { type TeamModel } from "../models/team";

export interface CreateTeamModel {
  identifier: string;
  carPlate?: string | null;
  skillId?: string | null;
  contractId: string;
}

export interface CreateTeam {
  create(team: CreateTeamModel): Promise<TeamModel>;
}
