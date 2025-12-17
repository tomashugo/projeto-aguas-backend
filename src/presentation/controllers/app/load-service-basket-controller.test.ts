import { LoadServiceBasketController } from "./load-service-basket-controller";
import { LoadServiceBasketByAccountAndDate } from "../../../domain/usecases/load-service-basket-by-account-and-date";
import { ServiceBasketModel } from "../../../domain/models/service-basket";
import { HttpRequest } from "../../protocols";
import { PlateInUseError } from "../../errors/plate-in-use-error";
import { ServiceBasketAlreadyAssignedError } from "../../errors/service-basket-already-assigned-error";

const makeServiceBasketModel = (
  overrides: Partial<ServiceBasketModel> = {}
): ServiceBasketModel => ({
  id: "any_id",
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
  team: {
    id: "any_team_id",
    identifier: "TEAM-001",
    carPlate: "ABC1234",
    skillId: null,
    contractId: "any_contract_id",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const makeLoadServiceBasketByAccountAndDate = (): LoadServiceBasketByAccountAndDate => {
  class LoadServiceBasketByAccountAndDateStub
    implements LoadServiceBasketByAccountAndDate
  {
    async load(
      accountId: string,
      date: Date,
      carPlate: string
    ): Promise<ServiceBasketModel | null> {
      return null;
    }
  }
  return new LoadServiceBasketByAccountAndDateStub();
};

interface SutTypes {
  sut: LoadServiceBasketController;
  loadServiceBasketByAccountAndDateStub: LoadServiceBasketByAccountAndDate;
}

const makeSut = (): SutTypes => {
  const loadServiceBasketByAccountAndDateStub =
    makeLoadServiceBasketByAccountAndDate();
  const sut = new LoadServiceBasketController(
    loadServiceBasketByAccountAndDateStub
  );
  return {
    sut,
    loadServiceBasketByAccountAndDateStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    targetAccountId: "any_account_id",
    carPlate: "ABC1234",
  },
  body: {},
  ...overrides,
});

describe("LoadServiceBasketController", () => {
  describe("Quando cesta é carregada com sucesso", () => {
    test("Deve retornar 200 com serviceBasket quando encontrada", async () => {
      const { sut, loadServiceBasketByAccountAndDateStub } = makeSut();
      const serviceBasket = makeServiceBasketModel();
      jest
        .spyOn(loadServiceBasketByAccountAndDateStub, "load")
        .mockResolvedValueOnce(serviceBasket);

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.serviceBasket).toEqual(serviceBasket);
    });

    test("Deve retornar 200 com serviceBasket: null quando não encontrada", async () => {
      const { sut, loadServiceBasketByAccountAndDateStub } = makeSut();
      jest
        .spyOn(loadServiceBasketByAccountAndDateStub, "load")
        .mockResolvedValueOnce(null);

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.serviceBasket).toBeNull();
    });
  });

  describe("Chamada do usecase", () => {
    test("Deve chamar LoadServiceBasketByAccountAndDate com os parâmetros corretos", async () => {
      const { sut, loadServiceBasketByAccountAndDateStub } = makeSut();
      const loadSpy = jest.spyOn(
        loadServiceBasketByAccountAndDateStub,
        "load"
      );

      await sut.handle(makeFakeRequest());

      expect(loadSpy).toHaveBeenCalled();
      expect(loadSpy).toHaveBeenCalledWith(
        "any_account_id",
        expect.any(Date),
        "ABC1234"
      );
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve retornar 409 quando PlateInUseError é lançado", async () => {
      const { sut, loadServiceBasketByAccountAndDateStub } = makeSut();
      const carPlate = "ABC1234";
      jest
        .spyOn(loadServiceBasketByAccountAndDateStub, "load")
        .mockRejectedValueOnce(new PlateInUseError(carPlate));

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(409);
      expect(httpResponse.body).toBeInstanceOf(PlateInUseError);
      expect(httpResponse.body.message).toContain(carPlate);
    });

    test("Deve retornar 409 quando ServiceBasketAlreadyAssignedError é lançado", async () => {
      const { sut, loadServiceBasketByAccountAndDateStub } = makeSut();
      const existingBasketId = "existing_basket_id";
      jest
        .spyOn(loadServiceBasketByAccountAndDateStub, "load")
        .mockRejectedValueOnce(
          new ServiceBasketAlreadyAssignedError(existingBasketId)
        );

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(409);
      expect(httpResponse.body).toBeInstanceOf(ServiceBasketAlreadyAssignedError);
      expect(httpResponse.body.message).toContain(existingBasketId);
    });

    test("Deve retornar 500 quando erro genérico é lançado", async () => {
      const { sut, loadServiceBasketByAccountAndDateStub } = makeSut();
      jest
        .spyOn(loadServiceBasketByAccountAndDateStub, "load")
        .mockRejectedValueOnce(new Error("Internal error"));

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

