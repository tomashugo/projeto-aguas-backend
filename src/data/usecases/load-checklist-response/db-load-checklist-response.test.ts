import { DbLoadChecklistResponse } from "./db-load-checklist-response";
import { LoadChecklistResponseRepository } from "../../protocols/db/checklist/load-checklist-response-repository";
import { ChecklistResponseModel } from "../../../domain/models/checklist";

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

const makeLoadChecklistResponseRepository =
  (): LoadChecklistResponseRepository => {
    class LoadChecklistResponseRepositoryStub
      implements LoadChecklistResponseRepository
    {
      async loadResponse(): Promise<ChecklistResponseModel | null> {
        return makeChecklistResponseModel();
      }
    }
    return new LoadChecklistResponseRepositoryStub();
  };

interface SutTypes {
  sut: DbLoadChecklistResponse;
  loadChecklistResponseRepositoryStub: LoadChecklistResponseRepository;
}

const makeSut = (): SutTypes => {
  const loadChecklistResponseRepositoryStub =
    makeLoadChecklistResponseRepository();
  const sut = new DbLoadChecklistResponse(loadChecklistResponseRepositoryStub);
  return {
    sut,
    loadChecklistResponseRepositoryStub,
  };
};

describe("DbLoadChecklistResponse", () => {
  describe("Carregar com contractId", () => {
    test("Deve chamar repositório com contractId quando fornecido", async () => {
      const { sut, loadChecklistResponseRepositoryStub } = makeSut();
      const loadSpy = jest.spyOn(
        loadChecklistResponseRepositoryStub,
        "loadResponse"
      );

      await sut.load("response_id", "contract_123");

      expect(loadSpy).toHaveBeenCalledWith("response_id", "contract_123");
    });

    test("Deve retornar resposta quando encontrada", async () => {
      const { sut } = makeSut();

      const result = await sut.load("response_id", "contract_123");

      expect(result).toBeDefined();
      expect(result?.id).toBe("any_response_id");
      expect(result?.contractId).toBe("any_contract_id");
    });
  });

  describe("Carregar sem contractId", () => {
    test("Deve chamar repositório sem contractId quando não fornecido", async () => {
      const { sut, loadChecklistResponseRepositoryStub } = makeSut();
      const loadSpy = jest.spyOn(
        loadChecklistResponseRepositoryStub,
        "loadResponse"
      );

      await sut.load("response_id");

      expect(loadSpy).toHaveBeenCalledWith("response_id", undefined);
    });

    test("Deve retornar resposta mesmo sem contractId", async () => {
      const { sut } = makeSut();

      const result = await sut.load("response_id");

      expect(result).toBeDefined();
      expect(result?.id).toBe("any_response_id");
    });

    test("Deve retornar null quando resposta não encontrada", async () => {
      const { sut, loadChecklistResponseRepositoryStub } = makeSut();
      jest
        .spyOn(loadChecklistResponseRepositoryStub, "loadResponse")
        .mockResolvedValueOnce(null);

      const result = await sut.load("non_existent_id");

      expect(result).toBeNull();
    });
  });
});



