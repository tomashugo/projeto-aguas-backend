import { type SkillModel } from "../../../../domain/models/skill";

export interface LoadSkillRepository {
  load: (id: string) => Promise<SkillModel | null>;
}
