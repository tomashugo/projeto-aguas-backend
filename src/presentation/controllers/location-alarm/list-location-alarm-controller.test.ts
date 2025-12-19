import { ListLocationAlarmController } from "./list-location-alarm-controller";
import { ListLocationAlarm } from "../../../domain/usecases/list-location-alarm";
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

const makeListLocationAlarm = (): ListLocationAlarm => {
  class ListLocationAlarmStub implements ListLocationAlarm {
    async list(): Promise<any> {
      return {
        alarms: [makeLocationAlarmModel()],
        total: 1,
        page: 1,
        limit: 50,
        totalPages: 1,
      };
    }
  }
  return new ListLocationAlarmStub();
};

interface SutTypes {
  sut: ListLocationAlarmController;
  listLocationAlarmStub: ListLocationAlarm;
}

const makeSut = (): SutTypes => {
  const listLocationAlarmStub = makeListLocationAlarm();
  const sut = new ListLocationAlarmController(listLocationAlarmStub);
  return {
    sut,
    listLocationAlarmStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {},
  body: {},
  ...overrides,
});

describe("ListLocationAlarmController", () => {
  describe("Listagem de Alarmes", () => {
    test("Deve retornar 200 com lista paginada de alarmes", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.alarms).toBeDefined();
      expect(httpResponse.body.total).toBeDefined();
      expect(httpResponse.body.page).toBeDefined();
      expect(httpResponse.body.limit).toBeDefined();
      expect(httpResponse.body.totalPages).toBeDefined();
    });

    test("Deve chamar listLocationAlarm.list com filtros corretos", async () => {
      const { sut, listLocationAlarmStub } = makeSut();
      const listSpy = jest.spyOn(listLocationAlarmStub, "list");
      const httpRequest = makeFakeRequest({
        params: {
          contractId: "contract_123",
          accountId: "account_123",
          type: "no_location",
          active: "true",
          page: "1",
          limit: "10",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "contract_123",
          accountId: "account_123",
          type: "no_location",
          active: true,
          page: 1,
          limit: 10,
        })
      );
    });

    test("Deve usar valores padrão quando page e limit não são fornecidos", async () => {
      const { sut, listLocationAlarmStub } = makeSut();
      const listSpy = jest.spyOn(listLocationAlarmStub, "list");
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith({});
    });
  });

  describe("Filtros", () => {
    test("Deve filtrar por active=true corretamente", async () => {
      const { sut, listLocationAlarmStub } = makeSut();
      const listSpy = jest.spyOn(listLocationAlarmStub, "list");
      const httpRequest = makeFakeRequest({
        params: { active: "true" },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({ active: true })
      );
    });

    test("Deve filtrar por isRead corretamente", async () => {
      const { sut, listLocationAlarmStub } = makeSut();
      const listSpy = jest.spyOn(listLocationAlarmStub, "list");
      const httpRequest = makeFakeRequest({
        params: { isRead: "false" },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({ isRead: false })
      );
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listLocationAlarmStub } = makeSut();
      jest
        .spyOn(listLocationAlarmStub, "list")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

