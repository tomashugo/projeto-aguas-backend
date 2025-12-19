import { DbListLocationAlarm } from "./db-list-location-alarm";
import { ListLocationAlarmRepository } from "../../protocols/db/location-alarm/list-location-alarm-repository";
import { ListLocationAlarmFilters, ListLocationAlarmResult } from "../../../domain/usecases/list-location-alarm";

const makeListLocationAlarmResult = (
  overrides: Partial<ListLocationAlarmResult> = {}
): ListLocationAlarmResult => ({
  alarms: [],
  total: 0,
  page: 1,
  limit: 50,
  totalPages: 0,
  ...overrides,
});

const makeListLocationAlarmRepository = (): ListLocationAlarmRepository => {
  class ListLocationAlarmRepositoryStub implements ListLocationAlarmRepository {
    async list(): Promise<ListLocationAlarmResult> {
      return makeListLocationAlarmResult();
    }
  }
  return new ListLocationAlarmRepositoryStub();
};

interface SutTypes {
  sut: DbListLocationAlarm;
  listLocationAlarmRepositoryStub: ListLocationAlarmRepository;
}

const makeSut = (): SutTypes => {
  const listLocationAlarmRepositoryStub = makeListLocationAlarmRepository();
  const sut = new DbListLocationAlarm(listLocationAlarmRepositoryStub);
  return {
    sut,
    listLocationAlarmRepositoryStub,
  };
};

describe("DbListLocationAlarm", () => {
  describe("Listagem de Alarmes", () => {
    test("Deve retornar resultado da listagem", async () => {
      const { sut } = makeSut();

      const result = await sut.list();

      expect(result).toBeDefined();
      expect(result.alarms).toBeDefined();
      expect(result.total).toBeDefined();
      expect(result.page).toBeDefined();
      expect(result.limit).toBeDefined();
      expect(result.totalPages).toBeDefined();
    });

    test("Deve chamar listLocationAlarmRepository.list com filtros corretos", async () => {
      const { sut, listLocationAlarmRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listLocationAlarmRepositoryStub, "list");
      const filters: ListLocationAlarmFilters = {
        contractId: "contract_123",
        accountId: "account_123",
        type: "no_location",
        active: true,
        page: 1,
        limit: 10,
      };

      await sut.list(filters);

      expect(listSpy).toHaveBeenCalledWith(filters);
    });

    test("Deve chamar listLocationAlarmRepository.list sem filtros quando não fornecido", async () => {
      const { sut, listLocationAlarmRepositoryStub } = makeSut();
      const listSpy = jest.spyOn(listLocationAlarmRepositoryStub, "list");

      await sut.list();

      expect(listSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, listLocationAlarmRepositoryStub } = makeSut();
      jest
        .spyOn(listLocationAlarmRepositoryStub, "list")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.list()).rejects.toThrow("Database error");
    });
  });
});

