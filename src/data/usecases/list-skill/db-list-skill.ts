import { type ListSkill } from "../../../domain/usecases/list-skill";
import { type SkillModel } from "../../../domain/models/skill";
import { type ListSkillRepository } from "../../protocols/db/skill/list-skill-repository";

export class DbListSkill implements ListSkill {
  constructor(private readonly listSkillRepository: ListSkillRepository) {}

  async list(contractId?: string): Promise<SkillModel[]> {
    return await this.listSkillRepository.list(contractId);
  }
}
