import { PlanModel } from "../../../../domain/models/plan";

export interface ListPlanRepository {
  list(): Promise<PlanModel[]>;
}
