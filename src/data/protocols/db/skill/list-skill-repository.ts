import { type SkillModel } from "../../../../domain/models/skill";

export interface ListSkillRepository {
  list: () => Promise<SkillModel[]>;
}
