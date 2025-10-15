import { type SkillModel } from "../models/skill";

export interface EditSkill {
  edit(skillData: SkillModel): Promise<SkillModel>;
}
