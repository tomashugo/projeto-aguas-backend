import { LoadLocationAlarmController } from "./load-location-alarm-controller";
import { LoadLocationAlarm } from "../../../domain/usecases/load-location-alarm";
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

const makeLoadLocationAlarm = (): LoadLocationAlarm => {
  class LoadLocationAlarmStub implements LoadLocationAlarm {
    async load(): Promise<LocationAlarmModel | null> {
      return makeLocationAlarmModel();
    }
  }
  return new LoadLocationAlarmStub();
};

interface SutTypes {
  sut: LoadLocationAlarmController;
  loadLocationAlarmStub: LoadLocationAlarm;
}

const makeSut = (): SutTypes => {
  const loadLocationAlarmStub = makeLoadLocationAlarm();
  const sut = new LoadLocationAlarmController(loadLocationAlarmStub);
  return {
    sut,
    loadLocationAlarmStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: { id: "any_alarm_id" },
  body: {},
  ...overrides,
});

describe("LoadLocationAlarmController", () => {
  describe("Carregamento de Alarme", () => {
    test("Deve retornar 200 com alarme encontrado", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toBeDefined();
      expect(httpResponse.body.id).toBe("any_alarm_id");
    });

    test("Deve chamar loadLocationAlarm.load com id correto", async () => {
      const { sut, loadLocationAlarmStub } = makeSut();
      const loadSpy = jest.spyOn(loadLocationAlarmStub, "load");
      const httpRequest = makeFakeRequest({
        params: { id: "specific_alarm_id" },
      });

      await sut.handle(httpRequest);

      expect(loadSpy).toHaveBeenCalledWith("specific_alarm_id");
    });

    test("Deve retornar 404 quando alarme não é encontrado", async () => {
      const { sut, loadLocationAlarmStub } = makeSut();
      jest.spyOn(loadLocationAlarmStub, "load").mockResolvedValueOnce(null);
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
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, loadLocationAlarmStub } = makeSut();
      jest
        .spyOn(loadLocationAlarmStub, "load")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

