import { ListOrderController } from "./list-order-controller";
import { ListOrder } from "../../../domain/usecases/list-order";
import { OrderModel } from "../../../domain/models/order";
import { HttpRequest } from "../../protocols";

const makeOrderModel = (overrides: Partial<OrderModel> = {}): OrderModel => ({
  id: "any_order_id",
  number: "OS-001",
  seq: 1,
  origin: "origin",
  note: "note",
  attachments: [],
  contractId: "any_contract_id",
  consumerUnitId: null,
  serviceTypeId: null,
  statusId: null,
  createdAt: new Date("2024-01-15T00:00:00.000Z"),
  updatedAt: new Date("2024-01-15T00:00:00.000Z"),
  closedAt: null,
  materials: null,
  timeSpent: null,
  workDone: null,
  contract: {
    id: "any_contract_id",
    number: "CONTRACT-001",
    contractor: "any_contractor",
  },
  consumerUnit: null,
  serviceType: null,
  status: null,
  serviceBasket: null,
  serviceBasketId: null,
  ...overrides,
});

const makeListOrder = (): ListOrder => {
  class ListOrderStub implements ListOrder {
    async list(contractId?: string): Promise<OrderModel[]> {
      return [makeOrderModel()];
    }
    async listWithSkip(skip: number, contractId?: string): Promise<OrderModel[]> {
      return [makeOrderModel()];
    }
    async count(contractId?: string): Promise<number> {
      return 1;
    }
  }
  return new ListOrderStub();
};

interface SutTypes {
  sut: ListOrderController;
  listOrderStub: ListOrder;
}

const makeSut = (): SutTypes => {
  const listOrderStub = makeListOrder();
  const sut = new ListOrderController(listOrderStub);
  return {
    sut,
    listOrderStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    filterContractId: "any_contract_id",
  },
  body: {},
  ...overrides,
});

describe("ListOrderController", () => {
  describe("Listagem de Ordens", () => {
    test("Deve retornar 200 com lista de ordens", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.orders).toBeDefined();
      expect(Array.isArray(httpResponse.body.orders)).toBe(true);
    });

    test("Deve chamar listOrder.list com filterContractId correto", async () => {
      const { sut, listOrderStub } = makeSut();
      const listSpy = jest.spyOn(listOrderStub, "list");
      const httpRequest = makeFakeRequest({
        params: { filterContractId: "specific_contract_id" },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("specific_contract_id");
    });

    test("Deve chamar listOrder.list sem contractId quando filterContractId não é fornecido", async () => {
      const { sut, listOrderStub } = makeSut();
      const listSpy = jest.spyOn(listOrderStub, "list");
      const httpRequest = makeFakeRequest({
        params: {},
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Listagem com Skip (Paginação)", () => {
    test("Deve chamar listWithSkip quando skip é fornecido", async () => {
      const { sut, listOrderStub } = makeSut();
      const listWithSkipSpy = jest.spyOn(listOrderStub, "listWithSkip");
      const httpRequest = makeFakeRequest({
        params: { skip: "10", filterContractId: "contract_123" },
      });

      await sut.handle(httpRequest);

      expect(listWithSkipSpy).toHaveBeenCalledWith(10, "contract_123");
    });

    test("Deve chamar list quando skip é undefined", async () => {
      const { sut, listOrderStub } = makeSut();
      const listSpy = jest.spyOn(listOrderStub, "list");
      const httpRequest = makeFakeRequest({
        params: { filterContractId: "contract_123" },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("contract_123");
    });
  });

  describe("Isolamento por Contrato", () => {
    test("Deve passar filterContractId para o usecase (garantindo isolamento)", async () => {
      const { sut, listOrderStub } = makeSut();
      const listSpy = jest.spyOn(listOrderStub, "list");

      // Simula um usuário admin com contrato específico
      const httpRequest = makeFakeRequest({
        params: {
          filterContractId: "admin_contract_123",
          userContractId: "admin_contract_123",
          root: "false",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("admin_contract_123");
    });

    test("Deve passar filterContractId vazio para root (acesso a todos)", async () => {
      const { sut, listOrderStub } = makeSut();
      const listSpy = jest.spyOn(listOrderStub, "list");

      // Simula um usuário root sem filtro de contrato
      const httpRequest = makeFakeRequest({
        params: {
          filterContractId: "", // Root pode ver todos
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("");
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listOrderStub } = makeSut();
      jest.spyOn(listOrderStub, "list").mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });

    test("Deve retornar 500 quando listWithSkip lança exceção", async () => {
      const { sut, listOrderStub } = makeSut();
      jest.spyOn(listOrderStub, "listWithSkip").mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest({
        params: { skip: "10", filterContractId: "contract_123" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});







