import { type TeamModel } from "../models/team";

export interface ListTeam {
  list(): Promise<TeamModel[]>;
}
