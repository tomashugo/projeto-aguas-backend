import { DbListChecklistTemplate } from "./db-list-checklist-template";
import { ListChecklistTemplateRepository } from "../../protocols/db/checklist/list-checklist-template-repository";
import { ChecklistTemplateModel } from "../../../domain/models/checklist";
import { ListChecklistTemplateFilters } from "../../../domain/usecases/list-checklist-template";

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
  fields: [],
  ...overrides,
});

const makeListChecklistTemplateRepository =
  (): ListChecklistTemplateRepository => {
    class ListChecklistTemplateRepositoryStub
      implements ListChecklistTemplateRepository
    {
      async list(): Promise<ChecklistTemplateModel[]> {
        return [makeChecklistTemplateModel()];
      }
    }
    return new ListChecklistTemplateRepositoryStub();
  };

interface SutTypes {
  sut: DbListChecklistTemplate;
  listChecklistTemplateRepositoryStub: ListChecklistTemplateRepository;
}

const makeSut = (): SutTypes => {
  const listChecklistTemplateRepositoryStub =
    makeListChecklistTemplateRepository();
  const sut = new DbListChecklistTemplate(listChecklistTemplateRepositoryStub);
  return {
    sut,
    listChecklistTemplateRepositoryStub,
  };
};

describe("DbListChecklistTemplate", () => {
  describe("Listagem com contractId", () => {
    test("Deve chamar repositório com contractId quando fornecido", async () => {
      const { sut, listChecklistTemplateRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listChecklistTemplateRepositoryStub, "list");
      const filters: ListChecklistTemplateFilters = {
        contractId: "contract_123",
        triggerMoment: "SHIFT_START",
      };

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "contract_123",
          triggerMoment: "SHIFT_START",
        })
      );
    });
  });

  describe("Listagem sem contractId", () => {
    test("Deve chamar repositório sem contractId quando não fornecido", async () => {
      const { sut, listChecklistTemplateRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listChecklistTemplateRepositoryStub, "list");
      const filters: ListChecklistTemplateFilters = {
        triggerMoment: "SHIFT_START",
      };

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          triggerMoment: "SHIFT_START",
        })
      );
      expect(listSpy).toHaveBeenCalledWith(
        expect.not.objectContaining({
          contractId: expect.anything(),
        })
      );
    });

    test("Deve chamar repositório com filtros vazios quando nenhum filtro fornecido", async () => {
      const { sut, listChecklistTemplateRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listChecklistTemplateRepositoryStub, "list");
      const filters: ListChecklistTemplateFilters = {};

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
      expect(listSpy).toHaveBeenCalledWith({});
    });
  });

  describe("Retorno", () => {
    test("Deve retornar lista de templates", async () => {
      const { sut } = makeSut();
      const filters: ListChecklistTemplateFilters = {
        contractId: "contract_123",
      };

      const result = await sut.list(filters);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe("any_template_id");
    });
  });
});



