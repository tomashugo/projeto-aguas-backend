import { EndLocationAlarmController } from "./end-location-alarm-controller";
import { EndLocationAlarm } from "../../../domain/usecases/end-location-alarm";
import { LocationAlarmModel } from "../../../domain/models/location-alarm";
import { HttpRequest } from "../../protocols";

const makeLocationAlarmModel = (
  overrides: Partial<LocationAlarmModel> = {}
): LocationAlarmModel => ({
  id: "any_alarm_id",
  accountId: "any_account_id",
  operatorName: "Operador Teste",
  basketIds: ["basket1"],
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

const makeEndLocationAlarm = (): EndLocationAlarm => {
  class EndLocationAlarmStub implements EndLocationAlarm {
    async end(): Promise<LocationAlarmModel | null> {
      return makeLocationAlarmModel({
        endedAt: new Date("2024-01-15T11:00:00.000Z"),
      });
    }
  }
  return new EndLocationAlarmStub();
};

interface SutTypes {
  sut: EndLocationAlarmController;
  endLocationAlarmStub: EndLocationAlarm;
}

const makeSut = (): SutTypes => {
  const endLocationAlarmStub = makeEndLocationAlarm();
  const sut = new EndLocationAlarmController(endLocationAlarmStub);
  return {
    sut,
    endLocationAlarmStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: { id: "any_alarm_id" },
  body: {},
  ...overrides,
});

describe("EndLocationAlarmController", () => {
  describe("Finalização de Alarme", () => {
    test("Deve retornar 200 com alarme finalizado", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.endedAt).toBeDefined();
    });

    test("Deve chamar endLocationAlarm.end com id e endedAt corretos", async () => {
      const { sut, endLocationAlarmStub } = makeSut();
      const endSpy = jest.spyOn(endLocationAlarmStub, "end");
      const endedAt = "2024-01-15T11:00:00.000Z";
      const httpRequest = makeFakeRequest({
        params: { id: "specific_alarm_id" },
        body: { endedAt },
      });

      await sut.handle(httpRequest);

      expect(endSpy).toHaveBeenCalledWith(
        "specific_alarm_id",
        new Date(endedAt)
      );
    });

    test("Deve usar data atual quando endedAt não é fornecido", async () => {
      const { sut, endLocationAlarmStub } = makeSut();
      const endSpy = jest.spyOn(endLocationAlarmStub, "end");
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(endSpy).toHaveBeenCalledWith("any_alarm_id", undefined);
    });

    test("Deve retornar 404 quando alarme não é encontrado", async () => {
      const { sut, endLocationAlarmStub } = makeSut();
      jest.spyOn(endLocationAlarmStub, "end").mockResolvedValueOnce(null);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(404);
    });

    test("Deve retornar 400 quando id não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {},
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 400 quando endedAt é anterior a startedAt", async () => {
      const { sut, endLocationAlarmStub } = makeSut();
      jest
        .spyOn(endLocationAlarmStub, "end")
        .mockRejectedValueOnce(
          new Error("endedAt deve ser posterior a startedAt")
        );
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });

    test("Deve retornar 500 quando usecase lança exceção genérica", async () => {
      const { sut, endLocationAlarmStub } = makeSut();
      jest
        .spyOn(endLocationAlarmStub, "end")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

