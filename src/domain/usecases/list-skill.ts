import { type SkillModel } from "../models/skill";

export interface ListSkill {
  list(): Promise<SkillModel[]>;
}
