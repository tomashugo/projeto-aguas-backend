import { DbLoadChecklistTemplate } from "./db-load-checklist-template";
import { LoadChecklistTemplateRepository } from "../../protocols/db/checklist/load-checklist-template-repository";
import { ChecklistTemplateModel } from "../../../domain/models/checklist";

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
      label: "Campo 1",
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

const makeLoadChecklistTemplateRepository =
  (): LoadChecklistTemplateRepository => {
    class LoadChecklistTemplateRepositoryStub
      implements LoadChecklistTemplateRepository
    {
      async load(): Promise<ChecklistTemplateModel | null> {
        return makeChecklistTemplateModel();
      }
    }
    return new LoadChecklistTemplateRepositoryStub();
  };

interface SutTypes {
  sut: DbLoadChecklistTemplate;
  loadChecklistTemplateRepositoryStub: LoadChecklistTemplateRepository;
}

const makeSut = (): SutTypes => {
  const loadChecklistTemplateRepositoryStub =
    makeLoadChecklistTemplateRepository();
  const sut = new DbLoadChecklistTemplate(loadChecklistTemplateRepositoryStub);
  return {
    sut,
    loadChecklistTemplateRepositoryStub,
  };
};

describe("DbLoadChecklistTemplate", () => {
  describe("Carregar com contractId", () => {
    test("Deve chamar repositório com contractId quando fornecido", async () => {
      const { sut, loadChecklistTemplateRepositoryStub } = makeSut();
      const loadSpy = jest.spyOn(loadChecklistTemplateRepositoryStub, "load");

      await sut.load("template_id", "contract_123");

      expect(loadSpy).toHaveBeenCalledWith("template_id", "contract_123");
    });

    test("Deve retornar template quando encontrado", async () => {
      const { sut } = makeSut();

      const result = await sut.load("template_id", "contract_123");

      expect(result).toBeDefined();
      expect(result?.id).toBe("any_template_id");
      expect(result?.contractId).toBe("any_contract_id");
    });
  });

  describe("Carregar sem contractId", () => {
    test("Deve chamar repositório sem contractId quando não fornecido", async () => {
      const { sut, loadChecklistTemplateRepositoryStub } = makeSut();
      const loadSpy = jest.spyOn(loadChecklistTemplateRepositoryStub, "load");

      await sut.load("template_id");

      expect(loadSpy).toHaveBeenCalledWith("template_id", undefined);
    });

    test("Deve retornar template mesmo sem contractId", async () => {
      const { sut } = makeSut();

      const result = await sut.load("template_id");

      expect(result).toBeDefined();
      expect(result?.id).toBe("any_template_id");
    });

    test("Deve retornar null quando template não encontrado", async () => {
      const { sut, loadChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(loadChecklistTemplateRepositoryStub, "load")
        .mockResolvedValueOnce(null);

      const result = await sut.load("non_existent_id");

      expect(result).toBeNull();
    });
  });
});



