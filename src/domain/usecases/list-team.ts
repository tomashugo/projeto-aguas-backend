import { type TeamModel } from "../models/team";

export interface ListTeam {
  list(contractId?: string): Promise<TeamModel[]>;
}
