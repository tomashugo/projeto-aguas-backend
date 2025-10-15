import { type PlanModel } from "../models/plan";

export interface EditPlan {
  edit(planData: PlanModel): Promise<PlanModel>;
}
