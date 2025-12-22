import { DbListServiceBasket } from "./db-list-service-basket";
import { ListServiceBasketRepository } from "../../protocols/db/service-basket/list-service-basket-repository";
import { ServiceBasketModel } from "../../../domain/models/service-basket";

const makeServiceBasketModel = (
  overrides: Partial<ServiceBasketModel> = {}
): ServiceBasketModel => ({
  id: "any_service_basket_id",
  plannedDate: new Date("2024-01-15T00:00:00.000Z"),
  distance: 1000,
  geometry: null,
  accountId: "any_account_id",
  contractId: "any_contract_id",
  teamId: "any_team_id",
  orders: [],
  account: null,
  contract: {
    id: "any_contract_id",
    number: "12345",
    contractor: "any_contractor",
  },
  team: null,
  createdAt: new Date("2024-01-15T00:00:00.000Z"),
  updatedAt: new Date("2024-01-15T00:00:00.000Z"),
  ...overrides,
});

const makeListServiceBasketRepository = (): ListServiceBasketRepository => {
  class ListServiceBasketRepositoryStub implements ListServiceBasketRepository {
    async list(contractId?: string): Promise<ServiceBasketModel[]> {
      return [makeServiceBasketModel()];
    }
  }
  return new ListServiceBasketRepositoryStub();
};

interface SutTypes {
  sut: DbListServiceBasket;
  listServiceBasketRepositoryStub: ListServiceBasketRepository;
}

const makeSut = (): SutTypes => {
  const listServiceBasketRepositoryStub = makeListServiceBasketRepository();
  const sut = new DbListServiceBasket(listServiceBasketRepositoryStub);
  return {
    sut,
    listServiceBasketRepositoryStub,
  };
};

describe("DbListServiceBasket", () => {
  describe("Listagem de Service Baskets", () => {
    test("Deve retornar lista de service baskets", async () => {
      const { sut } = makeSut();

      const result = await sut.list();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("plannedDate");
      expect(result[0]).toHaveProperty("contractId");
    });

    test("Deve retornar lista vazia quando não há service baskets", async () => {
      const { sut, listServiceBasketRepositoryStub } = makeSut();
      jest
        .spyOn(listServiceBasketRepositoryStub, "list")
        .mockResolvedValueOnce([]);

      const result = await sut.list();

      expect(result).toEqual([]);
    });

    test("Deve retornar service baskets com estrutura correta", async () => {
      const { sut } = makeSut();

      const result = await sut.list();

      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("plannedDate");
      expect(result[0]).toHaveProperty("distance");
      expect(result[0]).toHaveProperty("geometry");
      expect(result[0]).toHaveProperty("accountId");
      expect(result[0]).toHaveProperty("contractId");
      expect(result[0]).toHaveProperty("teamId");
      expect(result[0]).toHaveProperty("orders");
      expect(result[0]).toHaveProperty("account");
      expect(result[0]).toHaveProperty("contract");
      expect(result[0]).toHaveProperty("team");
      expect(result[0]).toHaveProperty("createdAt");
      expect(result[0]).toHaveProperty("updatedAt");
    });
  });

  describe("Filtro por Contrato", () => {
    test("Deve chamar repository.list com contractId quando fornecido", async () => {
      const { sut, listServiceBasketRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketRepositoryStub, "list");

      await sut.list("specific_contract_id");

      expect(listSpy).toHaveBeenCalledWith("specific_contract_id");
    });

    test("Deve chamar repository.list sem contractId quando não fornecido", async () => {
      const { sut, listServiceBasketRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketRepositoryStub, "list");

      await sut.list();

      expect(listSpy).toHaveBeenCalledWith(undefined);
    });

    test("Deve passar contractId undefined quando não fornecido", async () => {
      const { sut, listServiceBasketRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketRepositoryStub, "list");

      await sut.list();

      expect(listSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Estrutura do Contract", () => {
    test("Deve garantir que contract retornado tem apenas campos do select (id, number, contractor)", async () => {
      const { sut } = makeSut();

      const result = await sut.list();

      const contract = result[0].contract;
      // Contract deve ter apenas os campos do select
      expect(contract).toHaveProperty("id");
      expect(contract).toHaveProperty("number");
      expect(contract).toHaveProperty("contractor");
      // Não deve ter bases (pois usa select, não include)
      expect(contract).not.toHaveProperty("bases");
    });

    test("Deve garantir que contract não tem campos extras além do select", async () => {
      const { sut } = makeSut();

      const result = await sut.list();

      const contract = result[0].contract;
      const contractKeys = Object.keys(contract).sort();
      // Apenas id, number, contractor devem estar presentes
      expect(contractKeys).toEqual(["contractor", "id", "number"].sort());
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve propagar erro quando repository lança exceção", async () => {
      const { sut, listServiceBasketRepositoryStub } = makeSut();
      const error = new Error("Database error");
      jest
        .spyOn(listServiceBasketRepositoryStub, "list")
        .mockRejectedValueOnce(error);

      await expect(sut.list()).rejects.toThrow("Database error");
    });

    test("Deve propagar erro do Prisma quando query é inválida", async () => {
      const { sut, listServiceBasketRepositoryStub } = makeSut();
      const prismaError = new Error(
        "Invalid `prisma.serviceBasket.findMany()` invocation"
      );
      jest
        .spyOn(listServiceBasketRepositoryStub, "list")
        .mockRejectedValueOnce(prismaError);

      await expect(sut.list()).rejects.toThrow(
        "Invalid `prisma.serviceBasket.findMany()` invocation"
      );
    });
  });
});

