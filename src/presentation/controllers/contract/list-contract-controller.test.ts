import { ListContractController } from "./list-contract-controller";
import { ListContract } from "../../../domain/usecases/list-contract";
import { ContractModel } from "../../../domain/models/contract";
import { HttpRequest } from "../../protocols";

const makeContractModel = (overrides: Partial<ContractModel> = {}): ContractModel => ({
  id: "any_contract_id",
  number: "CONTRACT-001",
  contractor: "any_contractor",
  cnpj: "12.345.678/0001-00",
  cpf: null,
  alias: "Contract Alias",
  startValidity: new Date("2024-01-01T00:00:00.000Z"),
  endValidity: new Date("2024-12-31T23:59:59.999Z"),
  statusText: "Ativo",
  planId: null,
  createdAt: new Date("2024-01-15T00:00:00.000Z"),
  updatedAt: new Date("2024-01-15T00:00:00.000Z"),
  ...overrides,
});

const makeListContract = (): ListContract => {
  class ListContractStub implements ListContract {
    async list(): Promise<ContractModel[]> {
      return [makeContractModel()];
    }
  }
  return new ListContractStub();
};

interface SutTypes {
  sut: ListContractController;
  listContractStub: ListContract;
}

const makeSut = (): SutTypes => {
  const listContractStub = makeListContract();
  const sut = new ListContractController(listContractStub);
  return {
    sut,
    listContractStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {},
  body: {},
  ...overrides,
});

describe("ListContractController", () => {
  describe("Listagem de Contratos (Apenas Root)", () => {
    test("Deve retornar 200 com lista de contratos", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.contracts).toBeDefined();
      expect(Array.isArray(httpResponse.body.contracts)).toBe(true);
    });

    test("Deve chamar listContract.list", async () => {
      const { sut, listContractStub } = makeSut();
      const listSpy = jest.spyOn(listContractStub, "list");
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalled();
    });

    test("Deve retornar todos os contratos (acesso root)", async () => {
      const { sut, listContractStub } = makeSut();
      const contracts = [
        makeContractModel({ id: "contract_1", number: "C001" }),
        makeContractModel({ id: "contract_2", number: "C002" }),
        makeContractModel({ id: "contract_3", number: "C003" }),
      ];
      jest.spyOn(listContractStub, "list").mockResolvedValueOnce(contracts);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.contracts).toHaveLength(3);
      expect(httpResponse.body.contracts[0].number).toBe("C001");
      expect(httpResponse.body.contracts[1].number).toBe("C002");
      expect(httpResponse.body.contracts[2].number).toBe("C003");
    });
  });

  describe("Nota: Este endpoint é protegido por rootAuth middleware", () => {
    test("O controller assume que apenas root pode chegar aqui (protegido por middleware)", async () => {
      // Este teste documenta que a proteção de acesso é feita pelo middleware rootAuth
      // O controller em si não verifica permissões - isso é responsabilidade da camada de rotas
      const { sut, listContractStub } = makeSut();
      const listSpy = jest.spyOn(listContractStub, "list");
      
      // Simula uma requisição que passou pelo middleware rootAuth
      const httpRequest = makeFakeRequest({
        params: {
          root: "true", // Apenas root chega aqui (garantido pelo middleware)
        },
      });

      await sut.handle(httpRequest);

      // O controller simplesmente lista todos os contratos
      expect(listSpy).toHaveBeenCalled();
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listContractStub } = makeSut();
      jest.spyOn(listContractStub, "list").mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });

  describe("Estrutura de Resposta", () => {
    test("Deve retornar contratos com estrutura correta", async () => {
      const { sut, listContractStub } = makeSut();
      const contract = makeContractModel({
        id: "test_id",
        number: "TEST-001",
        contractor: "Test Contractor",
      });
      jest.spyOn(listContractStub, "list").mockResolvedValueOnce([contract]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.body.contracts[0]).toMatchObject({
        id: "test_id",
        number: "TEST-001",
        contractor: "Test Contractor",
      });
    });
  });
});







