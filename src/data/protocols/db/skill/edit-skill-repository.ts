import { type SkillModel } from "../../../../domain/models/skill";

export interface EditSkillRepository {
  edit: (data: SkillModel) => Promise<SkillModel>;
}
