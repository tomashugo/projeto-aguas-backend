import { DbCreateLocationAlarm } from "./db-create-location-alarm";
import { CreateLocationAlarmRepository } from "../../protocols/db/location-alarm/create-location-alarm-repository";
import { FindActiveAlarmByAccountAndTypeRepository } from "../../protocols/db/location-alarm/find-active-alarm-by-account-and-type-repository";
import { UpdateLocationAlarmRepository } from "../../protocols/db/location-alarm/update-location-alarm-repository";
import { LocationAlarmModel } from "../../../domain/models/location-alarm";
import { CreateLocationAlarmModel } from "../../../domain/usecases/create-location-alarm";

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

const makeCreateLocationAlarmModel = (
  overrides: Partial<CreateLocationAlarmModel> = {}
): CreateLocationAlarmModel => ({
  accountId: "any_account_id",
  operatorName: "Operador Teste",
  basketIds: ["basket1"],
  teamNames: ["Equipe 1"],
  type: "no_location",
  message: "Mensagem de teste",
  startedAt: new Date("2024-01-15T10:30:00.000Z"),
  ...overrides,
});

const makeCreateLocationAlarmRepository = (): CreateLocationAlarmRepository => {
  class CreateLocationAlarmRepositoryStub
    implements CreateLocationAlarmRepository
  {
    async create(): Promise<LocationAlarmModel> {
      return makeLocationAlarmModel();
    }
  }
  return new CreateLocationAlarmRepositoryStub();
};

const makeFindActiveAlarmByAccountAndTypeRepository =
  (): FindActiveAlarmByAccountAndTypeRepository => {
    class FindActiveAlarmByAccountAndTypeRepositoryStub
      implements FindActiveAlarmByAccountAndTypeRepository
    {
      async findActiveByAccountAndType(): Promise<LocationAlarmModel | null> {
        return null;
      }
    }
    return new FindActiveAlarmByAccountAndTypeRepositoryStub();
  };

const makeUpdateLocationAlarmRepository = (): UpdateLocationAlarmRepository => {
  class UpdateLocationAlarmRepositoryStub
    implements UpdateLocationAlarmRepository
  {
    async update(locationAlarm: LocationAlarmModel): Promise<LocationAlarmModel> {
      return locationAlarm;
    }
  }
  return new UpdateLocationAlarmRepositoryStub();
};

interface SutTypes {
  sut: DbCreateLocationAlarm;
  createLocationAlarmRepositoryStub: CreateLocationAlarmRepository;
  findActiveAlarmByAccountAndTypeRepositoryStub: FindActiveAlarmByAccountAndTypeRepository;
  updateLocationAlarmRepositoryStub: UpdateLocationAlarmRepository;
}

const makeSut = (): SutTypes => {
  const createLocationAlarmRepositoryStub = makeCreateLocationAlarmRepository();
  const findActiveAlarmByAccountAndTypeRepositoryStub =
    makeFindActiveAlarmByAccountAndTypeRepository();
  const updateLocationAlarmRepositoryStub =
    makeUpdateLocationAlarmRepository();
  const sut = new DbCreateLocationAlarm(
    createLocationAlarmRepositoryStub,
    findActiveAlarmByAccountAndTypeRepositoryStub,
    updateLocationAlarmRepositoryStub
  );
  return {
    sut,
    createLocationAlarmRepositoryStub,
    findActiveAlarmByAccountAndTypeRepositoryStub,
    updateLocationAlarmRepositoryStub,
  };
};

describe("DbCreateLocationAlarm", () => {
  describe("Quando não existe alarme ativo", () => {
    test("Deve criar novo alarme", async () => {
      const { sut, createLocationAlarmRepositoryStub } = makeSut();
      const createSpy = jest.spyOn(createLocationAlarmRepositoryStub, "create");
      const locationAlarmData = makeCreateLocationAlarmModel();

      await sut.create(locationAlarmData);

      expect(createSpy).toHaveBeenCalledWith(locationAlarmData);
    });

    test("Deve retornar alarme criado", async () => {
      const { sut } = makeSut();
      const locationAlarmData = makeCreateLocationAlarmModel();

      const result = await sut.create(locationAlarmData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
    });
  });

  describe("Quando existe alarme ativo do mesmo tipo", () => {
    test("Deve atualizar alarme existente preservando isRead", async () => {
      const { sut, findActiveAlarmByAccountAndTypeRepositoryStub, updateLocationAlarmRepositoryStub } = makeSut();
      const existingAlarm = makeLocationAlarmModel({
        id: "existing_alarm_id",
        isRead: true,
      });
      jest
        .spyOn(
          findActiveAlarmByAccountAndTypeRepositoryStub,
          "findActiveByAccountAndType"
        )
        .mockResolvedValueOnce(existingAlarm);
      const updateSpy = jest.spyOn(updateLocationAlarmRepositoryStub, "update");
      const locationAlarmData = makeCreateLocationAlarmModel();

      await sut.create(locationAlarmData);

      expect(updateSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "existing_alarm_id",
          isRead: true, // Preservado
          createdAt: existingAlarm.createdAt, // Preservado
        })
      );
    });

    test("Deve chamar findActiveByAccountAndType com parâmetros corretos", async () => {
      const { sut, findActiveAlarmByAccountAndTypeRepositoryStub } = makeSut();
      const findSpy = jest.spyOn(
        findActiveAlarmByAccountAndTypeRepositoryStub,
        "findActiveByAccountAndType"
      );
      const locationAlarmData = makeCreateLocationAlarmModel({
        accountId: "specific_account_id",
        type: "outdated_location",
      });

      await sut.create(locationAlarmData);

      expect(findSpy).toHaveBeenCalledWith(
        "specific_account_id",
        "outdated_location"
      );
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, createLocationAlarmRepositoryStub } = makeSut();
      jest
        .spyOn(createLocationAlarmRepositoryStub, "create")
        .mockRejectedValueOnce(new Error("Database error"));
      const locationAlarmData = makeCreateLocationAlarmModel();

      await expect(sut.create(locationAlarmData)).rejects.toThrow(
        "Database error"
      );
    });
  });
});

