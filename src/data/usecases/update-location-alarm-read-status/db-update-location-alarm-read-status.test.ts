import { DbUpdateLocationAlarmReadStatus } from "./db-update-location-alarm-read-status";
import { UpdateLocationAlarmReadStatusRepository } from "../../protocols/db/location-alarm/update-location-alarm-read-status-repository";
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

const makeUpdateLocationAlarmReadStatusRepository =
  (): UpdateLocationAlarmReadStatusRepository => {
    class UpdateLocationAlarmReadStatusRepositoryStub
      implements UpdateLocationAlarmReadStatusRepository
    {
      async updateReadStatus(): Promise<LocationAlarmModel | null> {
        return makeLocationAlarmModel({ isRead: true });
      }
    }
    return new UpdateLocationAlarmReadStatusRepositoryStub();
  };

interface SutTypes {
  sut: DbUpdateLocationAlarmReadStatus;
  updateLocationAlarmReadStatusRepositoryStub: UpdateLocationAlarmReadStatusRepository;
}

const makeSut = (): SutTypes => {
  const updateLocationAlarmReadStatusRepositoryStub =
    makeUpdateLocationAlarmReadStatusRepository();
  const sut = new DbUpdateLocationAlarmReadStatus(
    updateLocationAlarmReadStatusRepositoryStub
  );
  return {
    sut,
    updateLocationAlarmReadStatusRepositoryStub,
  };
};

describe("DbUpdateLocationAlarmReadStatus", () => {
  describe("Atualização de Status de Leitura", () => {
    test("Deve retornar alarme atualizado", async () => {
      const { sut } = makeSut();

      const result = await sut.updateReadStatus("any_alarm_id", true);

      expect(result).toBeDefined();
      expect(result?.isRead).toBe(true);
    });

    test("Deve chamar updateReadStatus com id e isRead corretos", async () => {
      const { sut, updateLocationAlarmReadStatusRepositoryStub } = makeSut();
      const updateSpy = jest.spyOn(
        updateLocationAlarmReadStatusRepositoryStub,
        "updateReadStatus"
      );

      await sut.updateReadStatus("specific_alarm_id", false);

      expect(updateSpy).toHaveBeenCalledWith("specific_alarm_id", false);
    });

    test("Deve retornar null quando alarme não é encontrado", async () => {
      const { sut, updateLocationAlarmReadStatusRepositoryStub } = makeSut();
      jest
        .spyOn(
          updateLocationAlarmReadStatusRepositoryStub,
          "updateReadStatus"
        )
        .mockResolvedValueOnce(null);

      const result = await sut.updateReadStatus("non_existent_id", true);

      expect(result).toBeNull();
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, updateLocationAlarmReadStatusRepositoryStub } = makeSut();
      jest
        .spyOn(
          updateLocationAlarmReadStatusRepositoryStub,
          "updateReadStatus"
        )
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.updateReadStatus("any_alarm_id", true)).rejects.toThrow(
        "Database error"
      );
    });
  });
});

