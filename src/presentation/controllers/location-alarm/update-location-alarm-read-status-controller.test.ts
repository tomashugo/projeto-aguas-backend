import { UpdateLocationAlarmReadStatusController } from "./update-location-alarm-read-status-controller";
import { UpdateLocationAlarmReadStatus } from "../../../domain/usecases/update-location-alarm-read-status";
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

const makeUpdateLocationAlarmReadStatus = (): UpdateLocationAlarmReadStatus => {
  class UpdateLocationAlarmReadStatusStub
    implements UpdateLocationAlarmReadStatus
  {
    async updateReadStatus(): Promise<LocationAlarmModel | null> {
      return makeLocationAlarmModel({ isRead: true });
    }
  }
  return new UpdateLocationAlarmReadStatusStub();
};

interface SutTypes {
  sut: UpdateLocationAlarmReadStatusController;
  updateLocationAlarmReadStatusStub: UpdateLocationAlarmReadStatus;
}

const makeSut = (): SutTypes => {
  const updateLocationAlarmReadStatusStub =
    makeUpdateLocationAlarmReadStatus();
  const sut = new UpdateLocationAlarmReadStatusController(
    updateLocationAlarmReadStatusStub
  );
  return {
    sut,
    updateLocationAlarmReadStatusStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: { id: "any_alarm_id" },
  body: { isRead: true },
  ...overrides,
});

describe("UpdateLocationAlarmReadStatusController", () => {
  describe("Atualização de Status de Leitura", () => {
    test("Deve retornar 200 com alarme atualizado", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.isRead).toBe(true);
    });

    test("Deve chamar updateReadStatus com id e isRead corretos", async () => {
      const { sut, updateLocationAlarmReadStatusStub } = makeSut();
      const updateSpy = jest.spyOn(
        updateLocationAlarmReadStatusStub,
        "updateReadStatus"
      );
      const httpRequest = makeFakeRequest({
        params: { id: "specific_alarm_id" },
        body: { isRead: false },
      });

      await sut.handle(httpRequest);

      expect(updateSpy).toHaveBeenCalledWith("specific_alarm_id", false);
    });

    test("Deve retornar 404 quando alarme não é encontrado", async () => {
      const { sut, updateLocationAlarmReadStatusStub } = makeSut();
      jest
        .spyOn(updateLocationAlarmReadStatusStub, "updateReadStatus")
        .mockResolvedValueOnce(null);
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

    test("Deve retornar 400 quando isRead não é boolean", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: { isRead: "true" },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, updateLocationAlarmReadStatusStub } = makeSut();
      jest
        .spyOn(updateLocationAlarmReadStatusStub, "updateReadStatus")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

