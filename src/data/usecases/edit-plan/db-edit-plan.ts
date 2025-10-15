import { type PlanModel } from "../../../domain/models/plan";
import { type EditPlan } from "../../../domain/usecases/edit-plan";
import { type EditPlanRepository } from "../../protocols/db/plan/edit-plan-repository";

export class DbEditPlan implements EditPlan {
  constructor(private readonly editPlanRepository: EditPlanRepository) {}

  async edit(planData: PlanModel): Promise<PlanModel> {
    const plan = await this.editPlanRepository.edit(planData);
    return plan;
  }
}
