import { type SkillModel } from "../models/skill";

export interface CreateSkillModel {
  name: string;
  contractId: string;
  monthlyCost?: number | null;
}

export interface CreateSkill {
  create(skill: CreateSkillModel): Promise<SkillModel>;
}
