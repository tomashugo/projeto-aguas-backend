import { type EditSkill } from "../../../domain/usecases/edit-skill";
import { type SkillModel } from "../../../domain/models/skill";
import { type EditSkillRepository } from "../../protocols/db/skill/edit-skill-repository";

export class DbEditSkill implements EditSkill {
  constructor(private readonly editSkillRepository: EditSkillRepository) {}

  async edit(skillData: SkillModel): Promise<SkillModel> {
    return await this.editSkillRepository.edit(skillData);
  }
}
