import { CreatePlanRepository } from '../../../../data/protocols/db/plan/create-plan-repository'
import { PlanModel } from '../../../../domain/models/plan'
import { CreatePlanModel } from '../../../../domain/usecases/create-plan'

export class PlanPostgresqlRepository implements CreatePlanRepository {
  async create (planData: CreatePlanModel): Promise<PlanModel> {
    return new Promise((resolve) => resolve({ id: 'any_id', ...planData }))
  }
}
