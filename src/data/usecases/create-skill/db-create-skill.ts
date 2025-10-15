import {
  type CreateSkill,
  type CreateSkillModel,
} from "../../../domain/usecases/create-skill";
import { type SkillModel } from "../../../domain/models/skill";
import { type CreateSkillRepository } from "../../protocols/db/skill/create-skill-repository";

export class DbCreateSkill implements CreateSkill {
  constructor(private readonly createSkillRepository: CreateSkillRepository) {}

  async create(skill: CreateSkillModel): Promise<SkillModel> {
    return await this.createSkillRepository.create(skill);
  }
}
