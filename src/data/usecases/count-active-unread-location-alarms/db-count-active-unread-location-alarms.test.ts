import { DbCountActiveUnreadLocationAlarms } from "./db-count-active-unread-location-alarms";
import { CountActiveUnreadLocationAlarmsRepository } from "../../protocols/db/location-alarm/count-active-unread-location-alarms-repository";

const makeCountActiveUnreadLocationAlarmsRepository =
  (): CountActiveUnreadLocationAlarmsRepository => {
    class CountActiveUnreadLocationAlarmsRepositoryStub
      implements CountActiveUnreadLocationAlarmsRepository
    {
      async count(): Promise<number> {
        return 5;
      }
    }
    return new CountActiveUnreadLocationAlarmsRepositoryStub();
  };

interface SutTypes {
  sut: DbCountActiveUnreadLocationAlarms;
  countActiveUnreadLocationAlarmsRepositoryStub: CountActiveUnreadLocationAlarmsRepository;
}

const makeSut = (): SutTypes => {
  const countActiveUnreadLocationAlarmsRepositoryStub =
    makeCountActiveUnreadLocationAlarmsRepository();
  const sut = new DbCountActiveUnreadLocationAlarms(
    countActiveUnreadLocationAlarmsRepositoryStub
  );
  return {
    sut,
    countActiveUnreadLocationAlarmsRepositoryStub,
  };
};

describe("DbCountActiveUnreadLocationAlarms", () => {
  describe("Contagem de Alarmes", () => {
    test("Deve retornar contagem de alarmes", async () => {
      const { sut } = makeSut();

      const result = await sut.count();

      expect(result).toBe(5);
    });

    test("Deve chamar count com contractId quando fornecido", async () => {
      const { sut, countActiveUnreadLocationAlarmsRepositoryStub } = makeSut();
      const countSpy = jest.spyOn(
        countActiveUnreadLocationAlarmsRepositoryStub,
        "count"
      );

      await sut.count("contract_123");

      expect(countSpy).toHaveBeenCalledWith("contract_123");
    });

    test("Deve chamar count sem contractId quando não fornecido", async () => {
      const { sut, countActiveUnreadLocationAlarmsRepositoryStub } = makeSut();
      const countSpy = jest.spyOn(
        countActiveUnreadLocationAlarmsRepositoryStub,
        "count"
      );

      await sut.count();

      expect(countSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, countActiveUnreadLocationAlarmsRepositoryStub } = makeSut();
      jest
        .spyOn(countActiveUnreadLocationAlarmsRepositoryStub, "count")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.count()).rejects.toThrow("Database error");
    });
  });
});

