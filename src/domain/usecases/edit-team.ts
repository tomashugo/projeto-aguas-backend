import { type TeamModel } from "../models/team";

export interface EditTeam {
  edit(teamData: TeamModel): Promise<TeamModel>;
}
