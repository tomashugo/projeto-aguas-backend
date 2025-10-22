import { type SkillModel } from "../models/skill";

export interface ListSkill {
  list(contractId?: string): Promise<SkillModel[]>;
}
