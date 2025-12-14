import { CheckShiftStartedController } from "./check-shift-started-controller";
import {
  CheckShiftStarted,
  CheckShiftStartedResult,
} from "../../../domain/usecases/check-shift-started";
import { ServiceBasketModel } from "../../../domain/models/service-basket";
import { HttpRequest } from "../../protocols";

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

const makeCheckShiftStarted = (): CheckShiftStarted => {
  class CheckShiftStartedStub implements CheckShiftStarted {
    async check(accountId: string, date: Date): Promise<CheckShiftStartedResult> {
      return {
        shiftStarted: false,
        serviceBasket: null,
      };
    }
  }
  return new CheckShiftStartedStub();
};

interface SutTypes {
  sut: CheckShiftStartedController;
  checkShiftStartedStub: CheckShiftStarted;
}

const makeSut = (): SutTypes => {
  const checkShiftStartedStub = makeCheckShiftStarted();
  const sut = new CheckShiftStartedController(checkShiftStartedStub);
  return {
    sut,
    checkShiftStartedStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    accountId: "any_account_id",
    date: "2024-01-15",
  },
  body: {},
  ...overrides,
});

describe("CheckShiftStartedController", () => {
  describe("Quando turno está iniciado", () => {
    test("Deve retornar 200 com shiftStarted: true e serviceBasket", async () => {
      const { sut, checkShiftStartedStub } = makeSut();
      const serviceBasket = makeServiceBasketModel();
      jest.spyOn(checkShiftStartedStub, "check").mockResolvedValueOnce({
        shiftStarted: true,
        serviceBasket,
      });

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.shiftStarted).toBe(true);
      expect(httpResponse.body.serviceBasket).toEqual(serviceBasket);
    });
  });

  describe("Quando turno não está iniciado", () => {
    test("Deve retornar 200 com shiftStarted: false e serviceBasket: null", async () => {
      const { sut, checkShiftStartedStub } = makeSut();
      jest.spyOn(checkShiftStartedStub, "check").mockResolvedValueOnce({
        shiftStarted: false,
        serviceBasket: null,
      });

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.shiftStarted).toBe(false);
      expect(httpResponse.body.serviceBasket).toBeNull();
    });
  });

  describe("Validação de parâmetros", () => {
    test("Deve retornar 400 quando accountId não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { date: "2024-01-15" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("accountId is required");
    });

    test("Deve retornar 400 quando date não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { accountId: "any_account_id" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("date is required");
    });

    test("Deve retornar 400 quando date tem formato inválido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: { accountId: "any_account_id", date: "invalid-date" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("Invalid date format");
    });
  });

  describe("Chamada do usecase", () => {
    test("Deve chamar CheckShiftStarted com os parâmetros corretos", async () => {
      const { sut, checkShiftStartedStub } = makeSut();
      const checkSpy = jest.spyOn(checkShiftStartedStub, "check");

      await sut.handle(makeFakeRequest());

      expect(checkSpy).toHaveBeenCalledWith(
        "any_account_id",
        new Date("2024-01-15T00:00:00.000Z")
      );
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve retornar 500 quando o usecase lança exceção", async () => {
      const { sut, checkShiftStartedStub } = makeSut();
      jest
        .spyOn(checkShiftStartedStub, "check")
        .mockRejectedValueOnce(new Error("Internal error"));

      const httpResponse = await sut.handle(makeFakeRequest());

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});
