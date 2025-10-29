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
    const result = await prisma.skill.create({
      data: {
        name: skill.name,
        contractId: skill.contractId,
        monthlyCost: skill.monthlyCost ?? null,
      },
    });
    return {
      ...result,
      monthlyCost: result.monthlyCost ? Number(result.monthlyCost) : null,
    };
  }

  async list(contractId?: string): Promise<SkillModel[]> {
    const whereClause = contractId ? { contractId } : {};
    const result = await prisma.skill.findMany({
      where: whereClause,
      include: {
        contract: {
          select: { contractor: true, number: true },
        },
      },
    });
    return result.map((item) => ({
      ...item,
      monthlyCost: item.monthlyCost ? Number(item.monthlyCost) : null,
    }));
  }

  async load(id: string): Promise<SkillModel | null> {
    const result = await prisma.skill.findUnique({ where: { id } });
    if (!result) return null;
    return {
      ...result,
      monthlyCost: result.monthlyCost ? Number(result.monthlyCost) : null,
    };
  }

  async edit(skillData: SkillModel): Promise<SkillModel> {
    if (!skillData.id) {
      throw new Error("Skill ID is required");
    }

    // Verificar se o skill existe e obter o contractId atual (não pode ser alterado)
    const existingSkill = await prisma.skill.findUnique({
      where: { id: skillData.id },
    });
    if (!existingSkill) {
      throw new Error("Skill not found");
    }

    // Usar o contractId da skill existente para validar unicidade (contractId não pode ser alterado)
    const contractId = existingSkill.contractId;

    // Validar unicidade do nome por contrato (usando o contractId da skill existente)
    const existingWithSameName = await prisma.skill.findFirst({
      where: {
        name: skillData.name,
        contractId: contractId,
        NOT: { id: skillData.id },
      },
    });
    if (existingWithSameName) {
      throw new Error("Skill name already in use for this contract");
    }

    // Preparar dados de update - contractId não pode ser atualizado diretamente (é uma relação no Prisma)
    // Apenas name e monthlyCost podem ser atualizados
    const dataToUpdate: any = {
      name: skillData.name,
    };

    if (skillData.monthlyCost !== undefined) {
      dataToUpdate.monthlyCost = skillData.monthlyCost;
    }

    try {
      const result = await prisma.skill.update({
        where: { id: skillData.id },
        data: dataToUpdate,
      });

      return {
        id: result.id,
        name: result.name,
        contractId: result.contractId,
        monthlyCost: result.monthlyCost ? Number(result.monthlyCost) : null,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      };
    } catch (error: any) {
      console.error("Erro no Prisma ao atualizar skill:", error);
      console.error("Dados sendo atualizados:", dataToUpdate);
      throw new Error(
        `Erro ao atualizar skill: ${error.message || String(error)}`
      );
    }
  }
}
