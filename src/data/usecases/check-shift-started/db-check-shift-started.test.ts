import { DbCheckShiftStarted } from "./db-check-shift-started";
import { CheckShiftStartedRepository } from "../../protocols/db/service-basket/check-shift-started-repository";
import { ServiceBasketModel } from "../../../domain/models/service-basket";

const makeServiceBasketModel = (
  overrides: Partial<ServiceBasketModel> = {}
): ServiceBasketModel => ({
  id: "any_id",
  plannedDate: new Date("2024-01-15T00:00:00.000Z"),
  distance: 1000,
  geometry: null,
  accountId: "any_account_id",
  contractId: "any_contract_id",
  teamId: "any_team_id",
  orders: [],
  account: null,
  contract: {
    id: "any_contract_id",
    number: "12345",
    contractor: "any_contractor",
  },
  team: {
    id: "any_team_id",
    identifier: "TEAM-001",
    carPlate: "ABC1234",
    skillId: null,
    contractId: "any_contract_id",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const makeCheckShiftStartedRepository = (): CheckShiftStartedRepository => {
  class CheckShiftStartedRepositoryStub implements CheckShiftStartedRepository {
    async checkShiftStarted(
      accountId: string,
      date: Date
    ): Promise<ServiceBasketModel | null> {
      return null;
    }
  }
  return new CheckShiftStartedRepositoryStub();
};

interface SutTypes {
  sut: DbCheckShiftStarted;
  checkShiftStartedRepositoryStub: CheckShiftStartedRepository;
}

const makeSut = (): SutTypes => {
  const checkShiftStartedRepositoryStub = makeCheckShiftStartedRepository();
  const sut = new DbCheckShiftStarted(checkShiftStartedRepositoryStub);
  return {
    sut,
    checkShiftStartedRepositoryStub,
  };
};

describe("DbCheckShiftStarted", () => {
  const accountId = "user_account_id";
  const date = new Date("2024-01-15T00:00:00.000Z");

  describe("Quando existe service-basket para o accountId e date", () => {
    test("Deve retornar shiftStarted: true e a serviceBasket", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      const existingBasket = makeServiceBasketModel({ accountId });
      jest
        .spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted")
        .mockResolvedValueOnce(existingBasket);

      const result = await sut.check(accountId, date);

      expect(result.shiftStarted).toBe(true);
      expect(result.serviceBasket).toEqual(existingBasket);
    });

    test("Deve chamar checkShiftStartedRepository com os parâmetros corretos", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      const checkSpy = jest.spyOn(
        checkShiftStartedRepositoryStub,
        "checkShiftStarted"
      );

      await sut.check(accountId, date);

      expect(checkSpy).toHaveBeenCalledWith(accountId, date);
    });
  });

  describe("Quando não existe service-basket para o accountId e date", () => {
    test("Deve retornar shiftStarted: false e serviceBasket: null", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      jest
        .spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted")
        .mockResolvedValueOnce(null);

      const result = await sut.check(accountId, date);

      expect(result.shiftStarted).toBe(false);
      expect(result.serviceBasket).toBeNull();
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando o repositório lança exceção", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      jest
        .spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.check(accountId, date)).rejects.toThrow("Database error");
    });
  });
});
