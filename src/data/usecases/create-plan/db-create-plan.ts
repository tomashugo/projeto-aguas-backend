import { PlanModel } from '../../../domain/models/plan'
import { CreatePlan, CreatePlanModel } from '../../../domain/usecases/create-plan'
import { CreatePlanRepository } from '../../protocols/db/plan/create-plan-repository'

export class DbCreatePlan implements CreatePlan {
  constructor (private readonly createPlanRepository: CreatePlanRepository) { }

  async create (planData: CreatePlanModel): Promise<PlanModel> {
    const plan = await this.createPlanRepository.create(Object.assign({}, planData))
    return plan
  }
}
