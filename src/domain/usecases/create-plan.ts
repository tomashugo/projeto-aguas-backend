import { type PlanModel } from '../models/plan'

export interface CreatePlanModel {
  name: string
}

export interface CreatePlan {
  create (plan: CreatePlanModel): Promise<PlanModel>
}
