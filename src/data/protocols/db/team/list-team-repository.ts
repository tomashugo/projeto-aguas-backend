import { type TeamModel } from "../../../../domain/models/team";

export interface ListTeamRepository {
  list: (contractId?: string) => Promise<TeamModel[]>;
}
