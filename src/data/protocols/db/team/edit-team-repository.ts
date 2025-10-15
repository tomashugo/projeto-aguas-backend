import { type TeamModel } from "../../../../domain/models/team";

export interface EditTeamRepository {
  edit: (data: TeamModel) => Promise<TeamModel>;
}
