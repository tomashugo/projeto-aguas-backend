import { type SkillModel } from "../models/skill";

export interface LoadSkill {
  load(id: string): Promise<SkillModel | null>;
}
