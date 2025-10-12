import { PlanModel } from "../../../domain/models/plan";
import { ListPlan } from "../../../domain/usecases/list-plan";
import { ListPlanRepository } from "../../protocols/db/plan/list-plan-repository";

export class DbListPlan implements ListPlan {
  constructor(private readonly listPlanRepository: ListPlanRepository) {}

  async list(): Promise<PlanModel[]> {
    const plans = await this.listPlanRepository.list();
    return plans;
  }
}
