import { ListBaseController } from "./list-base-controller";
import { ListBase } from "../../../domain/usecases/list-base";
import { BaseModel } from "../../../domain/models/contract";
import { HttpRequest } from "../../protocols";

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

const makeListBase = (): ListBase => {
  class ListBaseStub implements ListBase {
    async list(contractId: string): Promise<BaseModel[]> {
      return [makeBaseModel({ contractId })];
    }
  }
  return new ListBaseStub();
};

interface SutTypes {
  sut: ListBaseController;
  listBaseStub: ListBase;
}

const makeSut = (): SutTypes => {
  const listBaseStub = makeListBase();
  const sut = new ListBaseController(listBaseStub);
  return {
    sut,
    listBaseStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    contractId: "any_contract_id",
  },
  body: {},
  ...overrides,
});

describe("ListBaseController", () => {
  describe("Validação de contractId", () => {
    test("Deve retornar 400 quando contractId não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {},
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.error).toBe("contractId is required");
    });

    test("Deve retornar 400 quando contractId é uma string vazia", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { contractId: "" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.error).toBe("contractId is required");
    });

    test("Deve retornar 400 quando contractId é apenas espaços em branco", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { contractId: "   " },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.error).toBe("contractId is required");
    });

    test("Deve retornar 400 quando contractId é undefined", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { contractId: undefined },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.error).toBe("contractId is required");
    });
  });

  describe("Listagem de Bases", () => {
    test("Deve retornar 200 com lista de bases quando contractId é válido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { contractId: "valid_contract_id" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.bases).toBeDefined();
      expect(Array.isArray(httpResponse.body.bases)).toBe(true);
      expect(httpResponse.body.bases.length).toBeGreaterThan(0);
    });

    test("Deve chamar listBase.list com contractId trimado", async () => {
      const { sut, listBaseStub } = makeSut();
      const listSpy = jest.spyOn(listBaseStub, "list");
      const httpRequest = makeFakeRequest({
        params: { contractId: "  valid_contract_id  " },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("valid_contract_id");
      expect(listSpy).toHaveBeenCalledTimes(1);
    });

    test("Deve retornar lista vazia quando não há bases para o contrato", async () => {
      const { sut, listBaseStub } = makeSut();
      jest.spyOn(listBaseStub, "list").mockResolvedValueOnce([]);
      const httpRequest = makeFakeRequest({
        params: { contractId: "contract_without_bases" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.bases).toEqual([]);
    });

    test("Deve retornar apenas bases do contrato especificado", async () => {
      const { sut, listBaseStub } = makeSut();
      const contractId = "specific_contract_id";
      const bases = [
        makeBaseModel({ id: "base_1", contractId }),
        makeBaseModel({ id: "base_2", contractId }),
      ];
      jest.spyOn(listBaseStub, "list").mockResolvedValueOnce(bases);
      const httpRequest = makeFakeRequest({
        params: { contractId },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.bases).toHaveLength(2);
      expect(httpResponse.body.bases[0].contractId).toBe(contractId);
      expect(httpResponse.body.bases[1].contractId).toBe(contractId);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando listBase.list lança um erro", async () => {
      const { sut, listBaseStub } = makeSut();
      const error = new Error("Database error");
      jest.spyOn(listBaseStub, "list").mockRejectedValueOnce(error);
      const httpRequest = makeFakeRequest({
        params: { contractId: "valid_contract_id" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

