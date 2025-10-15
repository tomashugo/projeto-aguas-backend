import { type PlanModel } from "../models/plan";

export interface LoadPlan {
  load(id: string): Promise<PlanModel | null>;
}
