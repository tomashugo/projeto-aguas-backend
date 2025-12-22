import { ListServiceBasketController } from "./list-service-basket-controller";
import { ListServiceBasket } from "../../../domain/usecases/list-service-basket";
import { ServiceBasketModel } from "../../../domain/models/service-basket";
import { HttpRequest } from "../../protocols";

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

const makeListServiceBasket = (): ListServiceBasket => {
  class ListServiceBasketStub implements ListServiceBasket {
    async list(contractId?: string): Promise<ServiceBasketModel[]> {
      return [makeServiceBasketModel()];
    }
  }
  return new ListServiceBasketStub();
};

interface SutTypes {
  sut: ListServiceBasketController;
  listServiceBasketStub: ListServiceBasket;
}

const makeSut = (): SutTypes => {
  const listServiceBasketStub = makeListServiceBasket();
  const sut = new ListServiceBasketController(listServiceBasketStub);
  return {
    sut,
    listServiceBasketStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    userContractId: "any_contract_id",
    root: "false",
  },
  body: {},
  ...overrides,
});

describe("ListServiceBasketController", () => {
  describe("Listagem de Service Baskets", () => {
    test("Deve retornar 200 com lista de service baskets", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.serviceBaskets).toBeDefined();
      expect(Array.isArray(httpResponse.body.serviceBaskets)).toBe(true);
      expect(httpResponse.body.serviceBaskets.length).toBeGreaterThan(0);
    });

    test("Deve retornar service baskets com estrutura correta do contract (select limitando campos)", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();
      const serviceBasket = makeServiceBasketModel();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.serviceBaskets[0]).toHaveProperty("contract");
      expect(httpResponse.body.serviceBaskets[0].contract).toHaveProperty("id");
      expect(httpResponse.body.serviceBaskets[0].contract).toHaveProperty("number");
      expect(httpResponse.body.serviceBaskets[0].contract).toHaveProperty("contractor");
      // Garantir que contract não tem bases (pois usa select, não include)
      expect(httpResponse.body.serviceBaskets[0].contract).not.toHaveProperty("bases");
    });

    test("Deve retornar lista vazia quando não há service baskets", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      jest.spyOn(listServiceBasketStub, "list").mockResolvedValueOnce([]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.serviceBaskets).toEqual([]);
    });
  });

  describe("Filtro por Contrato", () => {
    test("Deve chamar listServiceBasket.list com userContractId quando usuário não é root", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketStub, "list");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "specific_contract_id",
          root: "false",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("specific_contract_id");
    });

    test("Deve chamar listServiceBasket.list sem contractId quando usuário é root", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketStub, "list");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "any_contract_id",
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalled();
      expect(listSpy).toHaveBeenCalledTimes(1);
      // Quando root, não passa contractId (0 argumentos)
      expect(listSpy.mock.calls[0]?.length).toBe(0);
    });

    test("Deve chamar listServiceBasket.list sem contractId quando root é 'true' mesmo com userContractId", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketStub, "list");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "some_contract_id",
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalled();
      expect(listSpy).toHaveBeenCalledTimes(1);
      // Quando root, não passa contractId (0 argumentos)
      expect(listSpy.mock.calls[0]?.length).toBe(0);
    });
  });

  describe("Isolamento por Contrato", () => {
    test("Deve passar userContractId para o usecase quando não é root (garantindo isolamento)", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketStub, "list");

      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "admin_contract_123",
          root: "false",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("admin_contract_123");
    });

    test("Root users devem ver todos os service baskets (sem filtro de contrato)", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      const listSpy = jest.spyOn(listServiceBasketStub, "list");

      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "any_contract_id",
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalled();
      expect(listSpy).toHaveBeenCalledTimes(1);
      // Quando root, não passa contractId (0 argumentos)
      expect(listSpy.mock.calls[0]?.length).toBe(0);
    });
  });

  describe("Estrutura de Resposta", () => {
    test("Deve retornar service baskets com todos os campos obrigatórios", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      const serviceBasket = httpResponse.body.serviceBaskets[0];
      expect(serviceBasket).toHaveProperty("id");
      expect(serviceBasket).toHaveProperty("plannedDate");
      expect(serviceBasket).toHaveProperty("contractId");
      expect(serviceBasket).toHaveProperty("orders");
      expect(serviceBasket).toHaveProperty("contract");
      expect(serviceBasket).toHaveProperty("createdAt");
      expect(serviceBasket).toHaveProperty("updatedAt");
    });

    test("Deve garantir que contract usa select (não include) - não deve ter bases", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      const contract = httpResponse.body.serviceBaskets[0].contract;
      // Contract deve ter apenas os campos do select: id, number, contractor
      expect(Object.keys(contract).sort()).toEqual(["contractor", "id", "number"].sort());
      // Não deve ter bases (pois usa select, não include)
      expect(contract).not.toHaveProperty("bases");
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      jest
        .spyOn(listServiceBasketStub, "list")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });

    test("Deve retornar 500 quando erro do Prisma ocorre (ex: select e include juntos)", async () => {
      const { sut, listServiceBasketStub } = makeSut();
      jest
        .spyOn(listServiceBasketStub, "list")
        .mockRejectedValueOnce(
          new Error("Invalid `prisma.serviceBasket.findMany()` invocation")
        );
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

