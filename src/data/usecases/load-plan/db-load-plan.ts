import { type PlanModel } from "../../../domain/models/plan";
import { type LoadPlan } from "../../../domain/usecases/load-plan";
import { type LoadPlanRepository } from "../../protocols/db/plan/load-plan-repository";

export class DbLoadPlan implements LoadPlan {
  constructor(private readonly loadPlanRepository: LoadPlanRepository) {}

  async load(id: string): Promise<PlanModel | null> {
    const plan = await this.loadPlanRepository.load(id);
    return plan;
  }
}
