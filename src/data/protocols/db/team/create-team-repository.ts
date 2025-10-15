import { type TeamModel } from "../../../../domain/models/team";
import { type CreateTeamModel } from "../../../../domain/usecases/create-team";

export interface CreateTeamRepository {
  create: (data: CreateTeamModel) => Promise<TeamModel>;
}
