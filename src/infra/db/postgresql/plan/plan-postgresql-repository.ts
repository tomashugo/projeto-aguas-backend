import { CreatePlanRepository } from "../../../../data/protocols/db/plan/create-plan-repository";
import { ListPlanRepository } from "../../../../data/protocols/db/plan/list-plan-repository";
import { LoadPlanRepository } from "../../../../data/protocols/db/plan/load-plan-repository";
import { EditPlanRepository } from "../../../../data/protocols/db/plan/edit-plan-repository";
import { PlanModel } from "../../../../domain/models/plan";
import { CreatePlanModel } from "../../../../domain/usecases/create-plan";
import { prisma } from "../helpers/prisma-client";

export class PlanPostgresqlRepository
  implements
    CreatePlanRepository,
    ListPlanRepository,
    LoadPlanRepository,
    EditPlanRepository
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

  async edit(planData: PlanModel): Promise<PlanModel> {
    if (!planData.id) {
      throw new Error("Plan ID is required for editing");
    }

    // Check if plan name is already in use by another plan
    if (planData.name) {
      const existingPlan = await prisma.plan.findFirst({
        where: { name: planData.name, id: { not: planData.id } },
      });
      if (existingPlan) {
        throw new Error("Plan name already in use");
      }
    }

    const { id, createdAt, updatedAt, ...updateData } = planData;
    // Filter out null values to avoid Prisma type issues
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return await prisma.plan.update({
      where: { id },
      data: filteredData,
    });
  }
}
