import { type PlanModel } from "../../../../domain/models/plan";

export interface EditPlanRepository {
  edit(planData: PlanModel): Promise<PlanModel>;
}
