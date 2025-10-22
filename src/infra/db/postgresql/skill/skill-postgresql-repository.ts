import { prisma } from "../helpers/prisma-client";
import { type SkillModel } from "../../../../domain/models/skill";
import { type CreateSkillModel } from "../../../../domain/usecases/create-skill";
import { type CreateSkillRepository } from "../../../../data/protocols/db/skill/create-skill-repository";
import { type ListSkillRepository } from "../../../../data/protocols/db/skill/list-skill-repository";
import { type LoadSkillRepository } from "../../../../data/protocols/db/skill/load-skill-repository";
import { type EditSkillRepository } from "../../../../data/protocols/db/skill/edit-skill-repository";

export class SkillPostgresqlRepository
  implements
    CreateSkillRepository,
    ListSkillRepository,
    LoadSkillRepository,
    EditSkillRepository
{
  async create(skill: CreateSkillModel): Promise<SkillModel> {
    if (
      (await prisma.skill.findFirst({
        where: { name: skill.name, contractId: skill.contractId },
      })) != null
    ) {
      throw new Error("Skill name already in use for this contract");
    }
    return await prisma.skill.create({ data: skill });
  }

  async list(contractId?: string): Promise<SkillModel[]> {
    const whereClause = contractId ? { contractId } : {};
    return await prisma.skill.findMany({
      where: whereClause,
      include: {
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
  }

  async load(id: string): Promise<SkillModel | null> {
    return await prisma.skill.findUnique({ where: { id } });
  }

  async edit(skillData: SkillModel): Promise<SkillModel> {
    if (!skillData.id) {
      throw new Error("Skill ID is required");
    }
    // ensure name uniqueness per contract when updating
    const existingWithSameName = await prisma.skill.findFirst({
      where: {
        name: skillData.name,
        contractId: skillData.contractId,
        NOT: { id: skillData.id },
      },
    });
    if (existingWithSameName) {
      throw new Error("Skill name already in use for this contract");
    }
    return await prisma.skill.update({
      where: { id: skillData.id },
      data: { name: skillData.name, contractId: skillData.contractId },
    });
  }
}
