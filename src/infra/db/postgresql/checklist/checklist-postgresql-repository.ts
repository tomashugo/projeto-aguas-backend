import { prisma } from "../helpers/prisma-client";
import {
  type ChecklistTemplateModel,
  type ChecklistResponseModel,
  TriggerMoment,
} from "../../../../domain/models/checklist";
import { type CreateChecklistTemplateInput } from "../../../../domain/usecases/create-checklist-template";
import { type ListChecklistTemplateFilters } from "../../../../domain/usecases/list-checklist-template";
import { type EditChecklistTemplateInput } from "../../../../domain/usecases/edit-checklist-template";
import { type CreateChecklistResponseInput } from "../../../../domain/usecases/create-checklist-response";
import { type ListChecklistResponseFilters } from "../../../../domain/usecases/list-checklist-response";
import { type CreateChecklistTemplateRepository } from "../../../../data/protocols/db/checklist/create-checklist-template-repository";
import { type ListChecklistTemplateRepository } from "../../../../data/protocols/db/checklist/list-checklist-template-repository";
import { type LoadChecklistTemplateRepository } from "../../../../data/protocols/db/checklist/load-checklist-template-repository";
import { type EditChecklistTemplateRepository } from "../../../../data/protocols/db/checklist/edit-checklist-template-repository";
import { type DeleteChecklistTemplateRepository } from "../../../../data/protocols/db/checklist/delete-checklist-template-repository";
import { type CreateChecklistResponseRepository } from "../../../../data/protocols/db/checklist/create-checklist-response-repository";
import { type ListChecklistResponseRepository } from "../../../../data/protocols/db/checklist/list-checklist-response-repository";
import { type LoadChecklistResponseRepository } from "../../../../data/protocols/db/checklist/load-checklist-response-repository";

export class ChecklistPostgresqlRepository
  implements
    CreateChecklistTemplateRepository,
    ListChecklistTemplateRepository,
    LoadChecklistTemplateRepository,
    EditChecklistTemplateRepository,
    DeleteChecklistTemplateRepository,
    CreateChecklistResponseRepository,
    ListChecklistResponseRepository,
    LoadChecklistResponseRepository
{
  // ==================== TEMPLATE METHODS ====================

  async create(data: CreateChecklistTemplateInput): Promise<ChecklistTemplateModel> {
    // Validar contrato
    const contract = await prisma.contract.findUnique({
      where: { id: data.contractId },
    });
    if (!contract) {
      throw new Error("Invalid contractId");
    }

    // Validar triggerMoment
    if (!Object.values(TriggerMoment).includes(data.triggerMoment as TriggerMoment)) {
      throw new Error("Invalid triggerMoment");
    }

    // Criar template com campos
    const result = await prisma.checklistTemplate.create({
      data: {
        name: data.name,
        triggerMoment: data.triggerMoment,
        isRequired: data.isRequired,
        contractId: data.contractId,
        fields: {
          create: data.fields.map((field) => ({
            label: field.label,
            fieldType: field.fieldType,
            options: field.options ?? [],
            order: field.order,
          })),
        },
      },
      include: {
        fields: {
          orderBy: { order: "asc" },
        },
      },
    });

    return result;
  }

  async list(filters: ListChecklistTemplateFilters): Promise<ChecklistTemplateModel[]> {
    const whereClause: any = {};

    if (filters.contractId) {
      whereClause.contractId = filters.contractId;
    }

    if (filters.triggerMoment) {
      whereClause.triggerMoment = filters.triggerMoment;
    }

    const results = await prisma.checklistTemplate.findMany({
      where: whereClause,
      include: {
        fields: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return results;
  }

  async load(id: string, contractId?: string): Promise<ChecklistTemplateModel | null> {
    const whereClause: any = { id };

    if (contractId) {
      whereClause.contractId = contractId;
    }

    const result = await prisma.checklistTemplate.findFirst({
      where: whereClause,
      include: {
        fields: {
          orderBy: { order: "asc" },
        },
      },
    });

    return result;
  }

  async edit(data: EditChecklistTemplateInput): Promise<ChecklistTemplateModel> {
    // Verificar se o template existe (e pertence ao contrato se contractId fornecido)
    const whereClause: any = { id: data.id };
    if (data.contractId) {
      whereClause.contractId = data.contractId;
    }

    const existingTemplate = await prisma.checklistTemplate.findFirst({
      where: whereClause,
      include: {
        fields: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!existingTemplate) {
      throw new Error("Checklist template not found");
    }

    // Validar triggerMoment
    if (!Object.values(TriggerMoment).includes(data.triggerMoment as TriggerMoment)) {
      throw new Error("Invalid triggerMoment");
    }

    // Verificar se há respostas vinculadas ao template
    const hasResponses = await prisma.checklistResponse.count({
      where: { checklistTemplateId: data.id },
    });

    // Atualizar template e campos
    // Preservar o contractId original do template (não permitir alteração)
    const result = await prisma.$transaction(async (tx) => {
      // Atualizar template (sem alterar contractId)
      await tx.checklistTemplate.update({
        where: { id: data.id },
        data: {
          name: data.name,
          triggerMoment: data.triggerMoment,
          isRequired: data.isRequired,
          // contractId não é alterado - mantém o valor original
        },
      });

      // Se não há respostas, podemos deletar e recriar os campos normalmente
      if (hasResponses === 0) {
        // Deletar campos antigos
        await tx.checklistTemplateField.deleteMany({
          where: { checklistTemplateId: data.id },
        });

        // Criar novos campos
        if (data.fields.length > 0) {
          await tx.checklistTemplateField.createMany({
            data: data.fields.map((field) => ({
              checklistTemplateId: data.id,
              label: field.label,
              fieldType: field.fieldType,
              options: field.options ?? [],
              order: field.order,
            })),
          });
        }
      } else {
        // Se há respostas, não podemos deletar campos
        // Apenas atualizar campos existentes e adicionar novos
        const existingFieldIds = new Set(existingTemplate.fields.map((f) => f.id));

        // Atualizar campos existentes que foram enviados com ID
        for (const field of data.fields) {
          const fieldId = (field as any).id;
          if (fieldId && existingFieldIds.has(fieldId)) {
            await tx.checklistTemplateField.update({
              where: { id: fieldId },
              data: {
                label: field.label,
                fieldType: field.fieldType,
                options: field.options ?? [],
                order: field.order,
              },
            });
          }
        }

        // Criar novos campos (sem ID ou com ID que não existe)
        const fieldsToCreate = data.fields.filter(
          (field: any) => !field.id || !existingFieldIds.has(field.id)
        );

        if (fieldsToCreate.length > 0) {
          await tx.checklistTemplateField.createMany({
            data: fieldsToCreate.map((field: any) => ({
              checklistTemplateId: data.id,
              label: field.label,
              fieldType: field.fieldType,
              options: field.options ?? [],
              order: field.order,
            })),
          });
        }
      }

      // Retornar template atualizado com todos os campos
      return await tx.checklistTemplate.findUnique({
        where: { id: data.id },
        include: {
          fields: {
            orderBy: { order: "asc" },
          },
        },
      });
    });

    if (!result) {
      throw new Error("Failed to update checklist template");
    }

    return result;
  }

  async delete(id: string, contractId: string): Promise<void> {
    // Verificar se o template existe e pertence ao contrato
    const existingTemplate = await prisma.checklistTemplate.findFirst({
      where: {
        id,
        contractId,
      },
    });

    if (!existingTemplate) {
      throw new Error("Checklist template not found");
    }

    // Deletar template (campos serão deletados em cascata)
    await prisma.checklistTemplate.delete({
      where: { id },
    });
  }

  async hasResponses(id: string): Promise<boolean> {
    const count = await prisma.checklistResponse.count({
      where: { checklistTemplateId: id },
    });
    return count > 0;
  }

  // ==================== RESPONSE METHODS ====================

  // Implementação para CreateChecklistResponseRepository
  async createChecklistResponse(
    data: CreateChecklistResponseInput
  ): Promise<ChecklistResponseModel> {
    // Validar template
    const template = await prisma.checklistTemplate.findFirst({
      where: {
        id: data.checklistTemplateId,
        contractId: data.contractId,
      },
      include: {
        fields: true,
      },
    });

    if (!template) {
      throw new Error("Checklist template not found");
    }

    // Validar accountId não é vazio
    if (!data.accountId) {
      throw new Error("accountId is required");
    }

    // Validar account existe
    const account = await prisma.account.findUnique({
      where: { id: data.accountId },
    });
    if (!account) {
      throw new Error("Invalid accountId");
    }

    // Validar vinculação correta baseada no triggerMoment
    if (template.triggerMoment === TriggerMoment.SHIFT_START) {
      if (!data.serviceBasketId) {
        throw new Error("SHIFT_START checklists must be linked to a serviceBasketId");
      }
      // Validar serviceBasket existe e pertence ao contrato
      const serviceBasket = await prisma.serviceBasket.findFirst({
        where: {
          id: data.serviceBasketId,
          contractId: data.contractId,
        },
      });
      if (!serviceBasket) {
        throw new Error("Invalid serviceBasketId or serviceBasket does not belong to contract");
      }
    } else {
      // BEFORE_SERVICE ou AFTER_SERVICE
      if (!data.orderId) {
        throw new Error(
          `${template.triggerMoment} checklists must be linked to an orderId`
        );
      }
      // Validar order existe e pertence ao contrato
      const order = await prisma.order.findFirst({
        where: {
          id: data.orderId,
          contractId: data.contractId,
        },
      });
      if (!order) {
        throw new Error("Invalid orderId or order does not belong to contract");
      }
    }

    // Validar se todos os campos obrigatórios foram respondidos
    const templateFieldIds = template.fields.map((f) => f.id);
    const responseFieldIds = data.fieldResponses.map((r) => r.checklistTemplateFieldId);

    for (const fieldId of templateFieldIds) {
      if (!responseFieldIds.includes(fieldId)) {
        throw new Error("Missing required field responses");
      }
    }

    // Validar se não há campos extras
    for (const fieldId of responseFieldIds) {
      if (!templateFieldIds.includes(fieldId)) {
        throw new Error("Invalid field response: field does not belong to this template");
      }
    }

    // Criar resposta com respostas de campos
    try {
      const result = await prisma.checklistResponse.create({
        data: {
          checklistTemplateId: data.checklistTemplateId,
          accountId: data.accountId,
          orderId: data.orderId ?? null,
          serviceBasketId: data.serviceBasketId ?? null,
          contractId: data.contractId,
          fieldResponses: {
            create: data.fieldResponses.map((response) => ({
              checklistTemplateFieldId: response.checklistTemplateFieldId,
              value: response.value,
            })),
          },
        },
        include: {
          fieldResponses: true,
        },
      });

      return result as ChecklistResponseModel;
    } catch (prismaError: any) {
      // Tratar erros específicos do Prisma
      if (prismaError.code === "P2002") {
        throw new Error("Checklist response already exists or violates unique constraint");
      }
      if (prismaError.code === "P2003") {
        throw new Error("Foreign key constraint violation - invalid reference ID");
      }
      // Re-throw outros erros para manter comportamento original
      throw prismaError;
    }
  }

  async listResponses(
    filters: ListChecklistResponseFilters
  ): Promise<ChecklistResponseModel[]> {
    const whereClause: any = {};

    if (filters.contractId) {
      whereClause.contractId = filters.contractId;
    }

    if (filters.checklistTemplateId) {
      whereClause.checklistTemplateId = filters.checklistTemplateId;
    }

    if (filters.accountId) {
      whereClause.accountId = filters.accountId;
    }

    if (filters.orderId) {
      whereClause.orderId = filters.orderId;
    }

    if (filters.serviceBasketId) {
      whereClause.serviceBasketId = filters.serviceBasketId;
    }

    if (filters.startDate || filters.endDate) {
      whereClause.createdAt = {};
      if (filters.startDate) {
        whereClause.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        whereClause.createdAt.lte = filters.endDate;
      }
    }

    const results = await prisma.checklistResponse.findMany({
      where: whereClause,
      include: {
        checklistTemplate: {
          select: {
            id: true,
            name: true,
            triggerMoment: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        order: {
          select: {
            id: true,
            number: true,
          },
        },
        serviceBasket: {
          select: {
            id: true,
            plannedDate: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return results;
  }

  async loadResponse(
    id: string,
    contractId?: string
  ): Promise<ChecklistResponseModel | null> {
    const whereClause: any = { id };

    if (contractId) {
      whereClause.contractId = contractId;
    }

    const result = await prisma.checklistResponse.findFirst({
      where: whereClause,
      include: {
        checklistTemplate: {
          select: {
            id: true,
            name: true,
            triggerMoment: true,
            isRequired: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        order: {
          select: {
            id: true,
            number: true,
          },
        },
        serviceBasket: {
          select: {
            id: true,
            plannedDate: true,
            team: {
              select: {
                id: true,
                identifier: true,
                carPlate: true,
              },
            },
          },
        },
        fieldResponses: {
          include: {
            checklistTemplateField: {
              select: {
                id: true,
                label: true,
                fieldType: true,
                order: true,
              },
            },
          },
          orderBy: {
            checklistTemplateField: {
              order: "asc",
            },
          },
        },
      },
    });

    return result;
  }
}

