import { PlanModel } from "../../../../domain/models/plan";
import { CreatePlanModel } from "../../../../domain/usecases/create-plan";

export interface CreatePlanRepository {
  create(planData: CreatePlanModel): Promise<PlanModel>;
}
