import { type SkillModel } from "../../../../domain/models/skill";

export interface ListSkillRepository {
  list: (contractId?: string) => Promise<SkillModel[]>;
}
