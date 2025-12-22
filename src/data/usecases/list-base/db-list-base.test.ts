import { DbListBase } from "./db-list-base";
import { ListBaseRepository } from "../../protocols/db/base/list-base-repository";
import { BaseModel } from "../../../domain/models/contract";

const makeBaseModel = (overrides: Partial<BaseModel> = {}): BaseModel => ({
  id: "any_base_id",
  name: "Base Principal",
  street: "Av Nossa Senhora de Copacabana",
  number: "20031",
  complement: null,
  zipCode: "22030-002",
  neighborhood: "Copacabana",
  city: "Rio de Janeiro",
  state: "RJ",
  latitude: -22.971177,
  longitude: -43.182543,
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T00:00:00.000Z"),
  updatedAt: new Date("2024-01-15T00:00:00.000Z"),
  ...overrides,
});

const makeListBaseRepository = (): ListBaseRepository => {
  class ListBaseRepositoryStub implements ListBaseRepository {
    async list(contractId: string): Promise<BaseModel[]> {
      return [makeBaseModel({ contractId })];
    }
  }
  return new ListBaseRepositoryStub();
};

interface SutTypes {
  sut: DbListBase;
  listBaseRepositoryStub: ListBaseRepository;
}

const makeSut = (): SutTypes => {
  const listBaseRepositoryStub = makeListBaseRepository();
  const sut = new DbListBase(listBaseRepositoryStub);
  return {
    sut,
    listBaseRepositoryStub,
  };
};

describe("DbListBase", () => {
  describe("Listagem de Bases", () => {
    test("Deve retornar lista de bases", async () => {
      const { sut } = makeSut();
      const contractId = "any_contract_id";

      const result = await sut.list(contractId);

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("contractId");
    });

    test("Deve retornar lista vazia quando não há bases", async () => {
      const { sut, listBaseRepositoryStub } = makeSut();
      jest.spyOn(listBaseRepositoryStub, "list").mockResolvedValueOnce([]);
      const contractId = "contract_without_bases";

      const result = await sut.list(contractId);

      expect(result).toEqual([]);
    });

    test("Deve chamar repository.list com contractId fornecido", async () => {
      const { sut, listBaseRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listBaseRepositoryStub, "list");
      const contractId = "specific_contract_id";

      await sut.list(contractId);

      expect(listSpy).toHaveBeenCalledWith(contractId);
      expect(listSpy).toHaveBeenCalledTimes(1);
    });

    test("Deve retornar apenas bases do contrato especificado", async () => {
      const { sut, listBaseRepositoryStub } = makeSut();
      const contractId = "specific_contract_id";
      const bases = [
        makeBaseModel({ id: "base_1", contractId }),
        makeBaseModel({ id: "base_2", contractId }),
      ];
      jest.spyOn(listBaseRepositoryStub, "list").mockResolvedValueOnce(bases);

      const result = await sut.list(contractId);

      expect(result).toHaveLength(2);
      expect(result[0].contractId).toBe(contractId);
      expect(result[1].contractId).toBe(contractId);
    });

    test("Deve retornar bases com estrutura completa", async () => {
      const { sut } = makeSut();
      const contractId = "any_contract_id";

      const result = await sut.list(contractId);

      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("street");
      expect(result[0]).toHaveProperty("number");
      expect(result[0]).toHaveProperty("complement");
      expect(result[0]).toHaveProperty("zipCode");
      expect(result[0]).toHaveProperty("neighborhood");
      expect(result[0]).toHaveProperty("city");
      expect(result[0]).toHaveProperty("state");
      expect(result[0]).toHaveProperty("latitude");
      expect(result[0]).toHaveProperty("longitude");
      expect(result[0]).toHaveProperty("contractId");
      expect(result[0]).toHaveProperty("createdAt");
      expect(result[0]).toHaveProperty("updatedAt");
    });
  });

  describe("Propagação de Erros", () => {
    test("Deve propagar erro do repository", async () => {
      const { sut, listBaseRepositoryStub } = makeSut();
      const error = new Error("Database error");
      jest.spyOn(listBaseRepositoryStub, "list").mockRejectedValueOnce(error);
      const contractId = "any_contract_id";

      await expect(sut.list(contractId)).rejects.toThrow("Database error");
    });
  });
});

