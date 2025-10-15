import { type SkillModel } from "../models/skill";

export interface CreateSkillModel {
  name: string;
  contractId: string;
}

export interface CreateSkill {
  create(skill: CreateSkillModel): Promise<SkillModel>;
}
