import { DbLoadLocationAlarm } from "./db-load-location-alarm";
import { LoadLocationAlarmRepository } from "../../protocols/db/location-alarm/load-location-alarm-repository";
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

const makeLoadLocationAlarmRepository = (): LoadLocationAlarmRepository => {
  class LoadLocationAlarmRepositoryStub implements LoadLocationAlarmRepository {
    async load(): Promise<LocationAlarmModel | null> {
      return makeLocationAlarmModel();
    }
  }
  return new LoadLocationAlarmRepositoryStub();
};

interface SutTypes {
  sut: DbLoadLocationAlarm;
  loadLocationAlarmRepositoryStub: LoadLocationAlarmRepository;
}

const makeSut = (): SutTypes => {
  const loadLocationAlarmRepositoryStub = makeLoadLocationAlarmRepository();
  const sut = new DbLoadLocationAlarm(loadLocationAlarmRepositoryStub);
  return {
    sut,
    loadLocationAlarmRepositoryStub,
  };
};

describe("DbLoadLocationAlarm", () => {
  describe("Carregamento de Alarme", () => {
    test("Deve retornar alarme quando encontrado", async () => {
      const { sut } = makeSut();

      const result = await sut.load("any_alarm_id");

      expect(result).toBeDefined();
      expect(result?.id).toBe("any_alarm_id");
    });

    test("Deve chamar loadLocationAlarmRepository.load com id correto", async () => {
      const { sut, loadLocationAlarmRepositoryStub } = makeSut();
      const loadSpy = jest.spyOn(loadLocationAlarmRepositoryStub, "load");

      await sut.load("specific_alarm_id");

      expect(loadSpy).toHaveBeenCalledWith("specific_alarm_id");
    });

    test("Deve retornar null quando alarme não é encontrado", async () => {
      const { sut, loadLocationAlarmRepositoryStub } = makeSut();
      jest
        .spyOn(loadLocationAlarmRepositoryStub, "load")
        .mockResolvedValueOnce(null);

      const result = await sut.load("non_existent_id");

      expect(result).toBeNull();
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, loadLocationAlarmRepositoryStub } = makeSut();
      jest
        .spyOn(loadLocationAlarmRepositoryStub, "load")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.load("any_alarm_id")).rejects.toThrow(
        "Database error"
      );
    });
  });
});

