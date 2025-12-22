import { ChecklistPostgresqlRepository } from "./checklist-postgresql-repository";
import { prisma } from "../helpers/prisma-client";
import { TriggerMoment } from "../../../../domain/models/checklist";
import { type EditChecklistTemplateInput } from "../../../../domain/usecases/edit-checklist-template";

// Mock do Prisma
jest.mock("../helpers/prisma-client", () => ({
  prisma: {
    checklistTemplate: {
      findFirst: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    checklistTemplateField: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
      update: jest.fn(),
    },
    checklistResponse: {
      count: jest.fn(),
    },
    contract: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const makeExistingTemplate = (overrides: any = {}) => ({
  id: "template_id",
  name: "Template Original",
  triggerMoment: "SHIFT_START",
  isRequired: false,
  contractId: "contract_id",
  createdAt: new Date(),
  updatedAt: new Date(),
  fields: [
    {
      id: "field_1",
      label: "Campo 1",
      fieldType: "BOOLEAN",
      options: [],
      order: 1,
      checklistTemplateId: "template_id",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "field_2",
      label: "Campo 2",
      fieldType: "TEXT",
      options: [],
      order: 2,
      checklistTemplateId: "template_id",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "field_3",
      label: "Campo 3",
      fieldType: "LIST",
      options: ["Opção 1"],
      order: 3,
      checklistTemplateId: "template_id",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "field_4",
      label: "Campo 4",
      fieldType: "BOOLEAN",
      options: [],
      order: 4,
      checklistTemplateId: "template_id",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "field_5",
      label: "Campo 5",
      fieldType: "TEXT",
      options: [],
      order: 5,
      checklistTemplateId: "template_id",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "field_6",
      label: "Campo 6",
      fieldType: "LIST",
      options: ["Opção A", "Opção B"],
      order: 6,
      checklistTemplateId: "template_id",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    ...(overrides.fields || []),
  ],
  ...overrides,
});

const makeEditInput = (overrides: Partial<EditChecklistTemplateInput> = {}): EditChecklistTemplateInput => ({
  id: "template_id",
  name: "Template Atualizado",
  triggerMoment: "SHIFT_START",
  isRequired: true,
  fields: [
    {
      label: "Campo 1 Atualizado",
      fieldType: "BOOLEAN",
      order: 1,
    },
    {
      label: "Campo 2 Atualizado",
      fieldType: "TEXT",
      order: 2,
    },
  ],
  ...overrides,
});

describe("ChecklistPostgresqlRepository - edit", () => {
  let repository: ChecklistPostgresqlRepository;
  let mockTransaction: jest.Mock;

  beforeEach(() => {
    repository = new ChecklistPostgresqlRepository();
    mockTransaction = jest.fn();
    (prisma.$transaction as jest.Mock) = mockTransaction;
    jest.clearAllMocks();
  });

  describe("Template sem respostas", () => {
    test("Deve deletar e recriar campos quando não há respostas", async () => {
      const existingTemplate = makeExistingTemplate();
      const editInput = makeEditInput();

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);
      (prisma.checklistResponse.count as jest.Mock).mockResolvedValue(0);

      const mockTx = {
        checklistTemplate: {
          update: jest.fn().mockResolvedValue({}),
          findUnique: jest.fn().mockResolvedValue({
            ...existingTemplate,
            name: "Template Atualizado",
            isRequired: true,
            fields: [
              {
                id: "new_field_1",
                label: "Campo 1 Atualizado",
                fieldType: "BOOLEAN",
                options: [],
                order: 1,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
              {
                id: "new_field_2",
                label: "Campo 2 Atualizado",
                fieldType: "TEXT",
                options: [],
                order: 2,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ],
          }),
        },
        checklistTemplateField: {
          deleteMany: jest.fn().mockResolvedValue({ count: 2 }),
          createMany: jest.fn().mockResolvedValue({ count: 2 }),
        },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      const result = await repository.edit(editInput);

      expect(mockTx.checklistTemplateField.deleteMany).toHaveBeenCalledWith({
        where: { checklistTemplateId: "template_id" },
      });
      expect(mockTx.checklistTemplateField.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          expect.objectContaining({
            label: "Campo 1 Atualizado",
            fieldType: "BOOLEAN",
            order: 1,
          }),
          expect.objectContaining({
            label: "Campo 2 Atualizado",
            fieldType: "TEXT",
            order: 2,
          }),
        ]),
      });
    });
  });

  describe("Template com respostas - Match por ordem", () => {
    test("Deve atualizar campos existentes por ordem quando não têm IDs", async () => {
      const existingTemplate = makeExistingTemplate();
      const editInput = makeEditInput({
        fields: [
          {
            label: "Campo 1 Atualizado",
            fieldType: "BOOLEAN",
            order: 1,
          },
          {
            label: "Campo 2 Atualizado",
            fieldType: "TEXT",
            order: 2,
          },
          {
            label: "Campo 3 Atualizado",
            fieldType: "LIST",
            options: ["Nova Opção"],
            order: 3,
          },
        ],
      });

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);
      (prisma.checklistResponse.count as jest.Mock).mockResolvedValue(1); // Tem respostas

      const updateCalls: any[] = [];
      const mockTx = {
        checklistTemplate: {
          update: jest.fn().mockResolvedValue({}),
          findUnique: jest.fn().mockResolvedValue({
            ...existingTemplate,
            name: "Template Atualizado",
            isRequired: true,
            fields: [
              {
                id: "field_1",
                label: "Campo 1 Atualizado",
                fieldType: "BOOLEAN",
                options: [],
                order: 1,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
              {
                id: "field_2",
                label: "Campo 2 Atualizado",
                fieldType: "TEXT",
                options: [],
                order: 2,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
              {
                id: "field_3",
                label: "Campo 3 Atualizado",
                fieldType: "LIST",
                options: ["Nova Opção"],
                order: 3,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ],
          }),
        },
        checklistTemplateField: {
          update: jest.fn().mockImplementation((args) => {
            updateCalls.push(args);
            return Promise.resolve({});
          }),
          createMany: jest.fn().mockResolvedValue({}),
        },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      await repository.edit(editInput);

      // Deve atualizar 3 campos (match por ordem)
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledTimes(3);
      
      // Primeiro campo deve ser atualizado com ID field_1
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledWith({
        where: { id: "field_1" },
        data: {
          label: "Campo 1 Atualizado",
          fieldType: "BOOLEAN",
          options: [],
          order: 1,
        },
      });

      // Segundo campo deve ser atualizado com ID field_2
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledWith({
        where: { id: "field_2" },
        data: {
          label: "Campo 2 Atualizado",
          fieldType: "TEXT",
          options: [],
          order: 2,
        },
      });

      // Terceiro campo deve ser atualizado com ID field_3
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledWith({
        where: { id: "field_3" },
        data: {
          label: "Campo 3 Atualizado",
          fieldType: "LIST",
          options: ["Nova Opção"],
          order: 3,
        },
      });

      // Não deve criar novos campos nem deletar
      expect(mockTx.checklistTemplateField.createMany).not.toHaveBeenCalled();
    });

    test("Deve criar apenas campos extras quando há mais campos enviados do que existentes", async () => {
      const existingTemplate = makeExistingTemplate({
        fields: [
          {
            id: "field_1",
            label: "Campo 1",
            fieldType: "BOOLEAN",
            options: [],
            order: 1,
            checklistTemplateId: "template_id",
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      });
      const editInput = makeEditInput({
        fields: [
          {
            label: "Campo 1 Atualizado",
            fieldType: "BOOLEAN",
            order: 1,
          },
          {
            label: "Campo Novo",
            fieldType: "TEXT",
            order: 2,
          },
        ],
      });

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);
      (prisma.checklistResponse.count as jest.Mock).mockResolvedValue(1);

      const mockTx = {
        checklistTemplate: {
          update: jest.fn().mockResolvedValue({}),
          findUnique: jest.fn().mockResolvedValue({
            ...existingTemplate,
            fields: [
              {
                id: "field_1",
                label: "Campo 1 Atualizado",
                fieldType: "BOOLEAN",
                options: [],
                order: 1,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
              {
                id: "new_field_2",
                label: "Campo Novo",
                fieldType: "TEXT",
                options: [],
                order: 2,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ],
          }),
        },
        checklistTemplateField: {
          update: jest.fn().mockResolvedValue({}),
          createMany: jest.fn().mockResolvedValue({}),
        },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      await repository.edit(editInput);

      // Deve atualizar o campo existente
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledTimes(1);
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledWith({
        where: { id: "field_1" },
        data: {
          label: "Campo 1 Atualizado",
          fieldType: "BOOLEAN",
          options: [],
          order: 1,
        },
      });

      // Deve criar apenas o campo novo
      expect(mockTx.checklistTemplateField.createMany).toHaveBeenCalledWith({
        data: [
          {
            checklistTemplateId: "template_id",
            label: "Campo Novo",
            fieldType: "TEXT",
            options: [],
            order: 2,
          },
        ],
      });
    });

    test("Não deve duplicar campos quando os mesmos 6 campos são enviados novamente", async () => {
      const existingTemplate = makeExistingTemplate();
      const editInput = makeEditInput({
        fields: [
          {
            label: "Campo 1",
            fieldType: "BOOLEAN",
            order: 1,
          },
          {
            label: "Campo 2",
            fieldType: "TEXT",
            order: 2,
          },
          {
            label: "Campo 3",
            fieldType: "LIST",
            options: ["Opção 1"],
            order: 3,
          },
          {
            label: "Campo 4",
            fieldType: "BOOLEAN",
            order: 4,
          },
          {
            label: "Campo 5",
            fieldType: "TEXT",
            order: 5,
          },
          {
            label: "Campo 6",
            fieldType: "LIST",
            options: ["Opção A", "Opção B"],
            order: 6,
          },
        ],
      });

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);
      (prisma.checklistResponse.count as jest.Mock).mockResolvedValue(1);

      const mockTx = {
        checklistTemplate: {
          update: jest.fn().mockResolvedValue({}),
          findUnique: jest.fn().mockResolvedValue(existingTemplate),
        },
        checklistTemplateField: {
          update: jest.fn().mockResolvedValue({}),
          createMany: jest.fn().mockResolvedValue({}),
        },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      await repository.edit(editInput);

      // Deve atualizar exatamente 6 campos (match por ordem)
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledTimes(6);
      
      // Não deve criar novos campos
      expect(mockTx.checklistTemplateField.createMany).not.toHaveBeenCalled();
    });
  });

  describe("Template com respostas - Campos com IDs", () => {
    test("Deve atualizar apenas campos com IDs válidos quando todos têm IDs", async () => {
      const existingTemplate = makeExistingTemplate();
      const editInput = makeEditInput({
        fields: [
          {
            id: "field_1",
            label: "Campo 1 Atualizado",
            fieldType: "BOOLEAN",
            order: 1,
          },
          {
            id: "field_2",
            label: "Campo 2 Atualizado",
            fieldType: "TEXT",
            order: 2,
          },
        ],
      });

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);
      (prisma.checklistResponse.count as jest.Mock).mockResolvedValue(1);

      const mockTx = {
        checklistTemplate: {
          update: jest.fn().mockResolvedValue({}),
          findUnique: jest.fn().mockResolvedValue({
            ...existingTemplate,
            fields: [
              {
                id: "field_1",
                label: "Campo 1 Atualizado",
                fieldType: "BOOLEAN",
                options: [],
                order: 1,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
              {
                id: "field_2",
                label: "Campo 2 Atualizado",
                fieldType: "TEXT",
                options: [],
                order: 2,
                checklistTemplateId: "template_id",
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ],
          }),
        },
        checklistTemplateField: {
          update: jest.fn().mockResolvedValue({}),
          createMany: jest.fn().mockResolvedValue({}),
        },
      };

      mockTransaction.mockImplementation(async (callback) => {
        return await callback(mockTx);
      });

      await repository.edit(editInput);

      // Deve atualizar apenas os 2 campos com IDs
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledTimes(2);
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledWith({
        where: { id: "field_1" },
        data: {
          label: "Campo 1 Atualizado",
          fieldType: "BOOLEAN",
          options: [],
          order: 1,
        },
      });
      expect(mockTx.checklistTemplateField.update).toHaveBeenCalledWith({
        where: { id: "field_2" },
        data: {
          label: "Campo 2 Atualizado",
          fieldType: "TEXT",
          options: [],
          order: 2,
        },
      });

      // Não deve criar novos campos
      expect(mockTx.checklistTemplateField.createMany).not.toHaveBeenCalled();
    });
  });

  describe("Validações", () => {
    test("Deve lançar erro quando template não existe", async () => {
      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(null);
      const editInput = makeEditInput();

      await expect(repository.edit(editInput)).rejects.toThrow(
        "Checklist template not found"
      );
    });

    test("Deve lançar erro quando triggerMoment é inválido", async () => {
      const existingTemplate = makeExistingTemplate();
      const editInput = makeEditInput({
        triggerMoment: "INVALID_MOMENT" as any,
      });

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);

      await expect(repository.edit(editInput)).rejects.toThrow("Invalid triggerMoment");
    });

    test("Deve validar contractId quando fornecido", async () => {
      const existingTemplate = makeExistingTemplate();
      const editInput = makeEditInput({
        contractId: "new_contract_id",
      });

      (prisma.checklistTemplate.findFirst as jest.Mock).mockResolvedValue(existingTemplate);
      (prisma.contract.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(repository.edit(editInput)).rejects.toThrow("Invalid contractId");
    });
  });
});

