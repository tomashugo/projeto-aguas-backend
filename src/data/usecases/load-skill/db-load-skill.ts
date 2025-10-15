import { type LoadSkill } from "../../../domain/usecases/load-skill";
import { type SkillModel } from "../../../domain/models/skill";
import { type LoadSkillRepository } from "../../protocols/db/skill/load-skill-repository";

export class DbLoadSkill implements LoadSkill {
  constructor(private readonly loadSkillRepository: LoadSkillRepository) {}

  async load(id: string): Promise<SkillModel | null> {
    return await this.loadSkillRepository.load(id);
  }
}
