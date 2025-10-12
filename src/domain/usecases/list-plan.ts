import { type PlanModel } from "../models/plan";

export interface ListPlan {
  list(): Promise<PlanModel[]>;
}
