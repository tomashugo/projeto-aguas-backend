import { type TeamModel } from "../../../../domain/models/team";

export interface LoadTeamRepository {
  load: (id: string) => Promise<TeamModel | null>;
}
