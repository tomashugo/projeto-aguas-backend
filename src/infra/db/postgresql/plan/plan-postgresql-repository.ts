import { CreatePlanRepository } from '../../../../data/protocols/db/plan/create-plan-repository'
import { PlanModel } from '../../../../domain/models/plan'
import { CreatePlanModel } from '../../../../domain/usecases/create-plan'
import { prisma } from '../helpers/prisma-client'

export class PlanPostgresqlRepository implements CreatePlanRepository {
  async create (planData: CreatePlanModel): Promise<PlanModel> {
    if (await prisma.plan.findFirst({ where: { name: planData.name } }) != null) {
      throw new Error('Plan name already in use')
    } else {
      return prisma.plan.create({ data: planData })
    }
  }
}
