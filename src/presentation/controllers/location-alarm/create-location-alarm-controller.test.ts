import { CreateLocationAlarmController } from "./create-location-alarm-controller";
import { CreateLocationAlarm } from "../../../domain/usecases/create-location-alarm";
import { LocationAlarmModel } from "../../../domain/models/location-alarm";
import { HttpRequest } from "../../protocols";

const makeLocationAlarmModel = (
  overrides: Partial<LocationAlarmModel> = {}
): LocationAlarmModel => ({
  id: "any_alarm_id",
  accountId: "any_account_id",
  operatorName: "Operador Teste",
  basketIds: ["basket1", "basket2"],
  teamNames: ["Equipe 1"],
  type: "no_location",
  message: "Mensagem de teste",
  startedAt: new Date("2024-01-15T10:30:00.000Z"),
  endedAt: null,
  isRead: false,
  minutesSinceLastUpdate: null,
  minDistanceFromRoutesKm: null,
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T10:30:00.000Z"),
  updatedAt: new Date("2024-01-15T10:30:00.000Z"),
  ...overrides,
});

const makeCreateLocationAlarm = (): CreateLocationAlarm => {
  class CreateLocationAlarmStub implements CreateLocationAlarm {
    async create(): Promise<LocationAlarmModel> {
      return makeLocationAlarmModel();
    }
  }
  return new CreateLocationAlarmStub();
};

interface SutTypes {
  sut: CreateLocationAlarmController;
  createLocationAlarmStub: CreateLocationAlarm;
}

const makeSut = (): SutTypes => {
  const createLocationAlarmStub = makeCreateLocationAlarm();
  const sut = new CreateLocationAlarmController(createLocationAlarmStub);
  return {
    sut,
    createLocationAlarmStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {},
  body: {
    accountId: "any_account_id",
    operatorName: "Operador Teste",
    basketIds: ["basket1"],
    teamNames: ["Equipe 1"],
    type: "no_location",
    message: "Mensagem de teste",
    startedAt: "2024-01-15T10:30:00.000Z",
  },
  ...overrides,
});

describe("CreateLocationAlarmController", () => {
  describe("Criação de Alarme", () => {
    test("Deve retornar 200 com alarme criado", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toBeDefined();
      expect(httpResponse.body.id).toBeDefined();
    });

    test("Deve chamar createLocationAlarm.create com dados corretos", async () => {
      const { sut, createLocationAlarmStub } = makeSut();
      const createSpy = jest.spyOn(createLocationAlarmStub, "create");
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          accountId: "any_account_id",
          operatorName: "Operador Teste",
          type: "no_location",
        })
      );
    });
  });

  describe("Validações", () => {
    test("Deve retornar 400 quando accountId não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          operatorName: "Operador Teste",
          type: "no_location",
          message: "Mensagem",
          startedAt: "2024-01-15T10:30:00.000Z",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });

    test("Deve retornar 400 quando type é inválido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          accountId: "any_account_id",
          operatorName: "Operador Teste",
          type: "invalid_type",
          message: "Mensagem",
          startedAt: "2024-01-15T10:30:00.000Z",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });

    test("Deve retornar 400 quando message não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          accountId: "any_account_id",
          operatorName: "Operador Teste",
          type: "no_location",
          startedAt: "2024-01-15T10:30:00.000Z",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, createLocationAlarmStub } = makeSut();
      jest
        .spyOn(createLocationAlarmStub, "create")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

