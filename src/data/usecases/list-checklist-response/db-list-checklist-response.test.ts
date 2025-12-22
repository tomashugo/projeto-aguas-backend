import { DbListChecklistResponse } from "./db-list-checklist-response";
import { ListChecklistResponseRepository } from "../../protocols/db/checklist/list-checklist-response-repository";
import { ChecklistResponseModel } from "../../../domain/models/checklist";
import { ListChecklistResponseFilters } from "../../../domain/usecases/list-checklist-response";

const makeChecklistResponseModel = (
  overrides: Partial<ChecklistResponseModel> = {}
): ChecklistResponseModel => ({
  id: "any_response_id",
  checklistTemplateId: "any_template_id",
  accountId: "any_account_id",
  orderId: null,
  serviceBasketId: "any_basket_id",
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T08:00:00.000Z"),
  updatedAt: new Date("2024-01-15T08:00:00.000Z"),
  fieldResponses: [],
  ...overrides,
});

const makeListChecklistResponseRepository =
  (): ListChecklistResponseRepository => {
    class ListChecklistResponseRepositoryStub
      implements ListChecklistResponseRepository
    {
      async listResponses(): Promise<ChecklistResponseModel[]> {
        return [makeChecklistResponseModel()];
      }
    }
    return new ListChecklistResponseRepositoryStub();
  };

interface SutTypes {
  sut: DbListChecklistResponse;
  listChecklistResponseRepositoryStub: ListChecklistResponseRepository;
}

const makeSut = (): SutTypes => {
  const listChecklistResponseRepositoryStub =
    makeListChecklistResponseRepository();
  const sut = new DbListChecklistResponse(listChecklistResponseRepositoryStub);
  return {
    sut,
    listChecklistResponseRepositoryStub,
  };
};

describe("DbListChecklistResponse", () => {
  describe("Listagem com contractId", () => {
    test("Deve chamar repositório com contractId quando fornecido", async () => {
      const { sut, listChecklistResponseRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(
        listChecklistResponseRepositoryStub,
        "listResponses"
      );
      const filters: ListChecklistResponseFilters = {
        contractId: "contract_123",
        checklistTemplateId: "template_123",
      };

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "contract_123",
          checklistTemplateId: "template_123",
        })
      );
    });
  });

  describe("Listagem sem contractId", () => {
    test("Deve chamar repositório sem contractId quando não fornecido", async () => {
      const { sut, listChecklistResponseRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(
        listChecklistResponseRepositoryStub,
        "listResponses"
      );
      const filters: ListChecklistResponseFilters = {
        checklistTemplateId: "template_123",
      };

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          checklistTemplateId: "template_123",
        })
      );
      expect(listSpy).toHaveBeenCalledWith(
        expect.not.objectContaining({
          contractId: expect.anything(),
        })
      );
    });

    test("Deve chamar repositório com filtros vazios quando nenhum filtro fornecido", async () => {
      const { sut, listChecklistResponseRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(
        listChecklistResponseRepositoryStub,
        "listResponses"
      );
      const filters: ListChecklistResponseFilters = {};

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
      expect(listSpy).toHaveBeenCalledWith({});
    });
  });

  describe("Retorno", () => {
    test("Deve retornar lista de respostas", async () => {
      const { sut } = makeSut();
      const filters: ListChecklistResponseFilters = {
        contractId: "contract_123",
      };

      const result = await sut.list(filters);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe("any_response_id");
    });
  });
});



