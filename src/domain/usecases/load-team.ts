import { type TeamModel } from "../models/team";

export interface LoadTeam {
  load(id: string): Promise<TeamModel | null>;
}
