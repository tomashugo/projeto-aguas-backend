import { DbCreateChecklistTemplate } from "./db-create-checklist-template";
import { CreateChecklistTemplateRepository } from "../../protocols/db/checklist/create-checklist-template-repository";
import { ChecklistTemplateModel } from "../../../domain/models/checklist";
import { CreateChecklistTemplateInput } from "../../../domain/usecases/create-checklist-template";

const makeChecklistTemplateModel = (
  overrides: Partial<ChecklistTemplateModel> = {}
): ChecklistTemplateModel => ({
  id: "any_template_id",
  name: "Checklist de Início de Turno",
  triggerMoment: "SHIFT_START",
  isRequired: true,
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T10:00:00.000Z"),
  updatedAt: new Date("2024-01-15T10:00:00.000Z"),
  fields: [
    {
      id: "field_1",
      label: "Veículo está limpo?",
      fieldType: "BOOLEAN",
      options: [],
      order: 1,
      checklistTemplateId: "any_template_id",
      createdAt: new Date("2024-01-15T10:00:00.000Z"),
      updatedAt: new Date("2024-01-15T10:00:00.000Z"),
    },
  ],
  ...overrides,
});

const makeCreateChecklistTemplateInput = (
  overrides: Partial<CreateChecklistTemplateInput> = {}
): CreateChecklistTemplateInput => ({
  name: "Checklist de Início de Turno",
  triggerMoment: "SHIFT_START",
  isRequired: true,
  contractId: "any_contract_id",
  fields: [
    {
      label: "Veículo está limpo?",
      fieldType: "BOOLEAN",
      options: [],
      order: 1,
    },
  ],
  ...overrides,
});

const makeCreateChecklistTemplateRepository =
  (): CreateChecklistTemplateRepository => {
    class CreateChecklistTemplateRepositoryStub
      implements CreateChecklistTemplateRepository
    {
      async create(): Promise<ChecklistTemplateModel> {
        return makeChecklistTemplateModel();
      }
    }
    return new CreateChecklistTemplateRepositoryStub();
  };

interface SutTypes {
  sut: DbCreateChecklistTemplate;
  createChecklistTemplateRepositoryStub: CreateChecklistTemplateRepository;
}

const makeSut = (): SutTypes => {
  const createChecklistTemplateRepositoryStub =
    makeCreateChecklistTemplateRepository();
  const sut = new DbCreateChecklistTemplate(createChecklistTemplateRepositoryStub);
  return {
    sut,
    createChecklistTemplateRepositoryStub,
  };
};

describe("DbCreateChecklistTemplate", () => {
  describe("Criação de Template", () => {
    test("Deve chamar repositório com dados corretos", async () => {
      const { sut, createChecklistTemplateRepositoryStub } = makeSut();
      const createSpy = jest.spyOn(
        createChecklistTemplateRepositoryStub,
        "create"
      );
      const templateData = makeCreateChecklistTemplateInput();

      await sut.create(templateData);

      expect(createSpy).toHaveBeenCalledWith(templateData);
    });

    test("Deve retornar template criado com sucesso", async () => {
      const { sut } = makeSut();
      const templateData = makeCreateChecklistTemplateInput();

      const result = await sut.create(templateData);

      expect(result).toBeDefined();
      expect(result.id).toBe("any_template_id");
      expect(result.name).toBe("Checklist de Início de Turno");
      expect(result.triggerMoment).toBe("SHIFT_START");
    });

    test("Deve retornar template com campos", async () => {
      const { sut } = makeSut();
      const templateData = makeCreateChecklistTemplateInput();

      const result = await sut.create(templateData);

      expect(result.fields).toBeDefined();
      expect(result.fields?.length).toBe(1);
      expect(result.fields?.[0].label).toBe("Veículo está limpo?");
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, createChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(createChecklistTemplateRepositoryStub, "create")
        .mockRejectedValueOnce(new Error("Database error"));
      const templateData = makeCreateChecklistTemplateInput();

      await expect(sut.create(templateData)).rejects.toThrow("Database error");
    });

    test("Deve propagar erro de contractId inválido", async () => {
      const { sut, createChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(createChecklistTemplateRepositoryStub, "create")
        .mockRejectedValueOnce(new Error("Invalid contractId"));
      const templateData = makeCreateChecklistTemplateInput();

      await expect(sut.create(templateData)).rejects.toThrow("Invalid contractId");
    });
  });
});



