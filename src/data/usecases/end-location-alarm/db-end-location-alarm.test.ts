import { DbEndLocationAlarm } from "./db-end-location-alarm";
import { EndLocationAlarmRepository } from "../../protocols/db/location-alarm/end-location-alarm-repository";
import { LocationAlarmModel } from "../../../domain/models/location-alarm";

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

const makeEndLocationAlarmRepository = (): EndLocationAlarmRepository => {
  class EndLocationAlarmRepositoryStub implements EndLocationAlarmRepository {
    async end(): Promise<LocationAlarmModel | null> {
      return makeLocationAlarmModel({
        endedAt: new Date("2024-01-15T11:00:00.000Z"),
      });
    }
  }
  return new EndLocationAlarmRepositoryStub();
};

interface SutTypes {
  sut: DbEndLocationAlarm;
  endLocationAlarmRepositoryStub: EndLocationAlarmRepository;
}

const makeSut = (): SutTypes => {
  const endLocationAlarmRepositoryStub = makeEndLocationAlarmRepository();
  const sut = new DbEndLocationAlarm(endLocationAlarmRepositoryStub);
  return {
    sut,
    endLocationAlarmRepositoryStub,
  };
};

describe("DbEndLocationAlarm", () => {
  describe("Finalização de Alarme", () => {
    test("Deve retornar alarme finalizado", async () => {
      const { sut } = makeSut();

      const result = await sut.end("any_alarm_id");

      expect(result).toBeDefined();
      expect(result?.endedAt).toBeDefined();
    });

    test("Deve chamar endLocationAlarmRepository.end com id e endedAt corretos", async () => {
      const { sut, endLocationAlarmRepositoryStub } = makeSut();
      const endSpy = jest.spyOn(endLocationAlarmRepositoryStub, "end");
      const endedAt = new Date("2024-01-15T11:00:00.000Z");

      await sut.end("specific_alarm_id", endedAt);

      expect(endSpy).toHaveBeenCalledWith("specific_alarm_id", endedAt);
    });

    test("Deve usar data atual quando endedAt não é fornecido", async () => {
      const { sut, endLocationAlarmRepositoryStub } = makeSut();
      const endSpy = jest.spyOn(endLocationAlarmRepositoryStub, "end");

      await sut.end("any_alarm_id");

      expect(endSpy).toHaveBeenCalledWith(
        "any_alarm_id",
        expect.any(Date)
      );
    });

    test("Deve retornar null quando alarme não é encontrado", async () => {
      const { sut, endLocationAlarmRepositoryStub } = makeSut();
      jest
        .spyOn(endLocationAlarmRepositoryStub, "end")
        .mockResolvedValueOnce(null);

      const result = await sut.end("non_existent_id");

      expect(result).toBeNull();
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, endLocationAlarmRepositoryStub } = makeSut();
      jest
        .spyOn(endLocationAlarmRepositoryStub, "end")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.end("any_alarm_id")).rejects.toThrow(
        "Database error"
      );
    });
  });
});

