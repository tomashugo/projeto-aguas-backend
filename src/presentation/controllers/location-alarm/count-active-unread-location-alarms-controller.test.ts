import { CountActiveUnreadLocationAlarmsController } from "./count-active-unread-location-alarms-controller";
import { CountActiveUnreadLocationAlarms } from "../../../domain/usecases/count-active-unread-location-alarms";
import { HttpRequest } from "../../protocols";

const makeCountActiveUnreadLocationAlarms =
  (): CountActiveUnreadLocationAlarms => {
    class CountActiveUnreadLocationAlarmsStub
      implements CountActiveUnreadLocationAlarms
    {
      async count(): Promise<number> {
        return 5;
      }
    }
    return new CountActiveUnreadLocationAlarmsStub();
  };

interface SutTypes {
  sut: CountActiveUnreadLocationAlarmsController;
  countActiveUnreadLocationAlarmsStub: CountActiveUnreadLocationAlarms;
}

const makeSut = (): SutTypes => {
  const countActiveUnreadLocationAlarmsStub =
    makeCountActiveUnreadLocationAlarms();
  const sut = new CountActiveUnreadLocationAlarmsController(
    countActiveUnreadLocationAlarmsStub
  );
  return {
    sut,
    countActiveUnreadLocationAlarmsStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {},
  body: {},
  ...overrides,
});

describe("CountActiveUnreadLocationAlarmsController", () => {
  describe("Contagem de Alarmes", () => {
    test("Deve retornar 200 com contagem de alarmes", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.count).toBe(5);
    });

    test("Deve chamar count com contractId quando fornecido", async () => {
      const { sut, countActiveUnreadLocationAlarmsStub } = makeSut();
      const countSpy = jest.spyOn(
        countActiveUnreadLocationAlarmsStub,
        "count"
      );
      const httpRequest = makeFakeRequest({
        params: { contractId: "contract_123" },
      });

      await sut.handle(httpRequest);

      expect(countSpy).toHaveBeenCalledWith("contract_123");
    });

    test("Deve chamar count sem contractId quando não fornecido", async () => {
      const { sut, countActiveUnreadLocationAlarmsStub } = makeSut();
      const countSpy = jest.spyOn(
        countActiveUnreadLocationAlarmsStub,
        "count"
      );
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(countSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, countActiveUnreadLocationAlarmsStub } = makeSut();
      jest
        .spyOn(countActiveUnreadLocationAlarmsStub, "count")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});

