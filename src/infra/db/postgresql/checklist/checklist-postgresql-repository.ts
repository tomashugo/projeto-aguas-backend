import { prisma } from "../helpers/prisma-client";
import {
  type ChecklistTemplateModel,
  type ChecklistResponseModel,
  type ChecklistTemplateFieldModel,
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
import { type DeleteChecklistTemplateFieldRepository } from "../../../../data/protocols/db/checklist/delete-checklist-template-field-repository";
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
    DeleteChecklistTemplateFieldRepository,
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
    // Verificar se o template existe
    const existingTemplate = await prisma.checklistTemplate.findFirst({
      where: { id: data.id },
      include: {
        fields: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!existingTemplate) {
      throw new Error("Checklist template not found");
    }

    // Se contractId foi fornecido, validar que o contrato existe
    if (data.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: data.contractId },
      });
      if (!contract) {
        throw new Error("Invalid contractId");
      }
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
    // Se contractId foi fornecido, atualizar o contractId (permitido para root users)
    const result = await prisma.$transaction(async (tx) => {
      // Preparar dados de atualização
      const updateData: any = {
        name: data.name,
        triggerMoment: data.triggerMoment,
        isRequired: data.isRequired,
      };

      // Se contractId foi fornecido, incluir na atualização
      if (data.contractId !== undefined) {
        updateData.contractId = data.contractId;
      }

      // Atualizar template
      await tx.checklistTemplate.update({
        where: { id: data.id },
        data: updateData,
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
        // Atualizar campos existentes e adicionar novos apenas se necessário
        const existingFields = existingTemplate.fields;
        const existingFieldIds = new Set(existingFields.map((f) => f.id));
        const fieldsWithIds = data.fields.filter((f: any) => f.id && existingFieldIds.has(f.id));
        const fieldsWithoutIds = data.fields.filter((f: any) => !f.id || !existingFieldIds.has(f.id));

        // Se todos os campos têm IDs válidos, atualizar apenas esses
        if (fieldsWithIds.length === data.fields.length) {
          // Todos os campos têm IDs - atualizar apenas esses
          for (const field of fieldsWithIds) {
            await tx.checklistTemplateField.update({
              where: { id: (field as any).id },
              data: {
                label: field.label,
                fieldType: field.fieldType,
                options: field.options ?? [],
                order: field.order,
              },
            });
          }
        } else {
          // Alguns campos não têm IDs - fazer match por ordem
          // Atualizar campos existentes na mesma ordem dos enviados
          const minLength = Math.min(existingFields.length, data.fields.length);
          
          for (let i = 0; i < minLength; i++) {
            const existingField = existingFields[i];
            const newField = data.fields[i];
            const fieldId = (newField as any).id;

            // Se o campo enviado tem ID e corresponde ao existente, usar o ID
            // Caso contrário, fazer match por ordem (primeiro com primeiro, etc.)
            const targetFieldId = fieldId && existingFieldIds.has(fieldId) 
              ? fieldId 
              : existingField.id;

            await tx.checklistTemplateField.update({
              where: { id: targetFieldId },
              data: {
                label: newField.label,
                fieldType: newField.fieldType,
                options: newField.options ?? [],
                order: newField.order,
              },
            });
          }

          // Se há mais campos enviados do que existentes, criar os extras
          if (data.fields.length > existingFields.length) {
            const extraFields = data.fields.slice(existingFields.length);
            await tx.checklistTemplateField.createMany({
              data: extraFields.map((field: any) => ({
                checklistTemplateId: data.id,
                label: field.label,
                fieldType: field.fieldType,
                options: field.options ?? [],
                order: field.order,
              })),
            });
          }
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

  // Overload para DeleteChecklistTemplateRepository
  async delete(id: string, contractId?: string): Promise<void>;
  // Overload para DeleteChecklistTemplateFieldRepository
  async delete(fieldId: string): Promise<void>;
  // Implementação
  async delete(idOrFieldId: string, contractId?: string): Promise<void> {
    // Se contractId é undefined e o segundo parâmetro não foi passado,
    // então é uma chamada para deletar field (DeleteChecklistTemplateFieldRepository)
    if (contractId === undefined && arguments.length === 1) {
      // Deletar field
      await prisma.checklistTemplateField.delete({
        where: { id: idOrFieldId },
      });
      return;
    }

    // Caso contrário, é uma chamada para deletar template (DeleteChecklistTemplateRepository)
    // Verificar se o template existe
    const whereClause: any = { id: idOrFieldId };
    
    // Se contractId foi fornecido, validar que o template pertence ao contrato
    // Root users: contractId é undefined, então não filtra por contrato
    if (contractId !== undefined) {
      whereClause.contractId = contractId;
    }

    const existingTemplate = await prisma.checklistTemplate.findFirst({
      where: whereClause,
    });

    if (!existingTemplate) {
      throw new Error("Checklist template not found");
    }

    // Deletar template (campos serão deletados em cascata)
    await prisma.checklistTemplate.delete({
      where: { id: idOrFieldId },
    });
  }

  async hasResponses(id: string): Promise<boolean> {
    const count = await prisma.checklistResponse.count({
      where: { checklistTemplateId: id },
    });
    return count > 0;
  }

  // ==================== TEMPLATE FIELD METHODS ====================

  async hasFieldResponses(fieldId: string): Promise<boolean> {
    const count = await prisma.checklistFieldResponse.count({
      where: { checklistTemplateFieldId: fieldId },
    });
    return count > 0;
  }

  async loadFieldById(
    fieldId: string,
    contractId?: string
  ): Promise<ChecklistTemplateFieldModel | null> {
    const field = await prisma.checklistTemplateField.findUnique({
      where: { id: fieldId },
      include: {
        checklistTemplate: {
          select: {
            contractId: true,
          },
        },
      },
    });

    if (!field) {
      return null;
    }

    // Se contractId não foi fornecido (usuário root), não validar contrato
    if (contractId !== undefined) {
      // Validar se o template pertence ao contrato
      if (field.checklistTemplate.contractId !== contractId) {
        return null;
      }
    }

    // Retornar apenas os dados do campo (sem a relação)
    const { checklistTemplate, ...fieldData } = field;
    return fieldData as ChecklistTemplateFieldModel;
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

