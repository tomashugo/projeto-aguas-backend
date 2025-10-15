import { CreatePlanRepository } from "../../../../data/protocols/db/plan/create-plan-repository";
import { ListPlanRepository } from "../../../../data/protocols/db/plan/list-plan-repository";
import { LoadPlanRepository } from "../../../../data/protocols/db/plan/load-plan-repository";
import { PlanModel } from "../../../../domain/models/plan";
import { CreatePlanModel } from "../../../../domain/usecases/create-plan";
import { prisma } from "../helpers/prisma-client";

export class PlanPostgresqlRepository
  implements CreatePlanRepository, ListPlanRepository, LoadPlanRepository
{
  async create(planData: CreatePlanModel): Promise<PlanModel> {
    if (
      (await prisma.plan.findFirst({ where: { name: planData.name } })) != null
    ) {
      throw new Error("Plan name already in use");
    } else {
      return prisma.plan.create({ data: planData });
    }
  }

  async list(): Promise<PlanModel[]> {
    return await prisma.plan.findMany({});
  }

  async load(id: string): Promise<PlanModel | null> {
    return await prisma.plan.findUnique({
      where: { id },
    });
  }
}
