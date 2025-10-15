import { type PlanModel } from "../../../../domain/models/plan";

export interface LoadPlanRepository {
  load(id: string): Promise<PlanModel | null>;
}
