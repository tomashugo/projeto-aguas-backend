import { type SkillModel } from "../../../../domain/models/skill";
import { type CreateSkillModel } from "../../../../domain/usecases/create-skill";

export interface CreateSkillRepository {
  create: (data: CreateSkillModel) => Promise<SkillModel>;
}
