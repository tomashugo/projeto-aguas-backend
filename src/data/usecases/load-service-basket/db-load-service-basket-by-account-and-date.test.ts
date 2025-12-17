import { DbLoadServiceBasketByAccountAndDate } from "./db-load-service-basket-by-account-and-date";
import { LoadServiceBasketByAccountAndDateRepository } from "../../protocols/db/service-basket/load-service-basket-by-account-and-date-repository";
import { LoadUnassignedServiceBasketRepository } from "../../protocols/db/service-basket/load-unassigned-service-basket-repository";
import { AssignServiceBasketToAccountRepository } from "../../protocols/db/service-basket/assign-service-basket-to-account-repository";
import { CheckPlateInUseRepository, PlateInUseResult } from "../../protocols/db/service-basket/check-plate-in-use-repository";
import { CheckShiftStartedRepository } from "../../protocols/db/service-basket/check-shift-started-repository";
import { ServiceBasketModel } from "../../../domain/models/service-basket";
import { PlateInUseError } from "../../../presentation/errors/plate-in-use-error";
import { ServiceBasketAlreadyAssignedError } from "../../../presentation/errors/service-basket-already-assigned-error";

const makeServiceBasketModel = (overrides: Partial<ServiceBasketModel> = {}): ServiceBasketModel => ({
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

const makeLoadServiceBasketByAccountAndDateRepository = (): LoadServiceBasketByAccountAndDateRepository => {
  class LoadServiceBasketByAccountAndDateRepositoryStub implements LoadServiceBasketByAccountAndDateRepository {
    async load(accountId: string, date: Date, carPlate: string): Promise<ServiceBasketModel | null> {
      return null;
    }
  }
  return new LoadServiceBasketByAccountAndDateRepositoryStub();
};

const makeLoadUnassignedServiceBasketRepository = (): LoadUnassignedServiceBasketRepository => {
  class LoadUnassignedServiceBasketRepositoryStub implements LoadUnassignedServiceBasketRepository {
    async loadOldestUnassigned(date: Date, carPlate: string): Promise<ServiceBasketModel | null> {
      return null;
    }
  }
  return new LoadUnassignedServiceBasketRepositoryStub();
};

const makeAssignServiceBasketToAccountRepository = (): AssignServiceBasketToAccountRepository => {
  class AssignServiceBasketToAccountRepositoryStub implements AssignServiceBasketToAccountRepository {
    async assignToAccount(serviceBasketId: string, accountId: string): Promise<ServiceBasketModel> {
      return makeServiceBasketModel({ id: serviceBasketId, accountId });
    }
  }
  return new AssignServiceBasketToAccountRepositoryStub();
};

const makeCheckPlateInUseRepository = (): CheckPlateInUseRepository => {
  class CheckPlateInUseRepositoryStub implements CheckPlateInUseRepository {
    async checkPlateInUse(date: Date, carPlate: string): Promise<PlateInUseResult | null> {
      return null;
    }
  }
  return new CheckPlateInUseRepositoryStub();
};

const makeCheckShiftStartedRepository = (): CheckShiftStartedRepository => {
  class CheckShiftStartedRepositoryStub implements CheckShiftStartedRepository {
    async checkShiftStarted(accountId: string, date: Date): Promise<ServiceBasketModel | null> {
      return null;
    }
  }
  return new CheckShiftStartedRepositoryStub();
};

interface SutTypes {
  sut: DbLoadServiceBasketByAccountAndDate;
  loadServiceBasketByAccountAndDateRepositoryStub: LoadServiceBasketByAccountAndDateRepository;
  loadUnassignedServiceBasketRepositoryStub: LoadUnassignedServiceBasketRepository;
  assignServiceBasketToAccountRepositoryStub: AssignServiceBasketToAccountRepository;
  checkPlateInUseRepositoryStub: CheckPlateInUseRepository;
  checkShiftStartedRepositoryStub: CheckShiftStartedRepository;
}

const makeSut = (): SutTypes => {
  const loadServiceBasketByAccountAndDateRepositoryStub = makeLoadServiceBasketByAccountAndDateRepository();
  const loadUnassignedServiceBasketRepositoryStub = makeLoadUnassignedServiceBasketRepository();
  const assignServiceBasketToAccountRepositoryStub = makeAssignServiceBasketToAccountRepository();
  const checkPlateInUseRepositoryStub = makeCheckPlateInUseRepository();
  const checkShiftStartedRepositoryStub = makeCheckShiftStartedRepository();
  const sut = new DbLoadServiceBasketByAccountAndDate(
    loadServiceBasketByAccountAndDateRepositoryStub,
    loadUnassignedServiceBasketRepositoryStub,
    assignServiceBasketToAccountRepositoryStub,
    checkPlateInUseRepositoryStub,
    checkShiftStartedRepositoryStub
  );
  return {
    sut,
    loadServiceBasketByAccountAndDateRepositoryStub,
    loadUnassignedServiceBasketRepositoryStub,
    assignServiceBasketToAccountRepositoryStub,
    checkPlateInUseRepositoryStub,
    checkShiftStartedRepositoryStub,
  };
};

describe("DbLoadServiceBasketByAccountAndDate", () => {
  const accountId = "user_account_id";
  const date = new Date("2024-01-15T00:00:00.000Z");
  const carPlate = "ABC1234";

  describe("Cenário 1: Usuário já possui cesta atribuída para a data/placa", () => {
    test("Deve retornar a cesta existente quando o usuário já possui uma cesta atribuída", async () => {
      const { sut, loadServiceBasketByAccountAndDateRepositoryStub } = makeSut();
      const existingBasket = makeServiceBasketModel({ accountId });
      jest.spyOn(loadServiceBasketByAccountAndDateRepositoryStub, "load").mockResolvedValueOnce(existingBasket);

      const result = await sut.load(accountId, date, carPlate);

      expect(result).toEqual(existingBasket);
    });

    test("Deve chamar loadServiceBasketByAccountAndDateRepository com os parâmetros corretos", async () => {
      const { sut, loadServiceBasketByAccountAndDateRepositoryStub } = makeSut();
      const loadSpy = jest.spyOn(loadServiceBasketByAccountAndDateRepositoryStub, "load");

      await sut.load(accountId, date, carPlate);

      expect(loadSpy).toHaveBeenCalledWith(accountId, date, carPlate);
    });
  });

  describe("Cenário 2: Usuário já possui cesta vinculada com outra placa", () => {
    test("Deve lançar ServiceBasketAlreadyAssignedError quando o usuário já tem uma cesta vinculada com outra placa", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      const existingBasketWithDifferentPlate = makeServiceBasketModel({
        id: "existing_basket_id",
        accountId,
        team: {
          id: "other_team_id",
          identifier: "TEAM-002",
          carPlate: "XYZ5678", // placa diferente
          skillId: null,
          contractId: "any_contract_id",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
      jest
        .spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted")
        .mockResolvedValueOnce(existingBasketWithDifferentPlate);

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow(
        ServiceBasketAlreadyAssignedError
      );
    });

    test("Deve incluir o ID da cesta existente na mensagem de erro", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      const existingBasketId = "existing_basket_id";
      const existingBasket = makeServiceBasketModel({
        id: existingBasketId,
        accountId,
      });
      jest
        .spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted")
        .mockResolvedValueOnce(existingBasket);

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow(
        `ServiceBasketAlreadyAssignedError: Usuário já possui uma cesta de serviços vinculada para esta data. Cesta atual: ${existingBasketId}`
      );
    });

    test("Deve chamar checkShiftStartedRepository com os parâmetros corretos", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      const checkShiftStartedSpy = jest.spyOn(
        checkShiftStartedRepositoryStub,
        "checkShiftStarted"
      );

      await sut.load(accountId, date, carPlate);

      expect(checkShiftStartedSpy).toHaveBeenCalledWith(accountId, date);
    });
  });

  describe("Cenário 3: Não há cesta do usuário, existe cesta não atribuída com mesma placa", () => {
    test("Deve atribuir a cesta não alocada ao usuário quando existe uma disponível com a mesma placa", async () => {
      const { sut, loadUnassignedServiceBasketRepositoryStub, assignServiceBasketToAccountRepositoryStub } = makeSut();
      const unassignedBasket = makeServiceBasketModel({ id: "unassigned_basket_id", accountId: null });
      jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned").mockResolvedValueOnce(unassignedBasket);
      const assignSpy = jest.spyOn(assignServiceBasketToAccountRepositoryStub, "assignToAccount");

      const result = await sut.load(accountId, date, carPlate);

      expect(assignSpy).toHaveBeenCalledWith("unassigned_basket_id", accountId);
      expect(result?.accountId).toBe(accountId);
    });

    test("Deve chamar loadUnassignedServiceBasketRepository com os parâmetros corretos", async () => {
      const { sut, loadUnassignedServiceBasketRepositoryStub } = makeSut();
      const loadOldestUnassignedSpy = jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned");

      await sut.load(accountId, date, carPlate);

      expect(loadOldestUnassignedSpy).toHaveBeenCalledWith(date, carPlate);
    });
  });

  describe("Cenário 4: Não há cesta disponível", () => {
    test("Deve retornar null quando não há cesta atribuída nem não atribuída disponível", async () => {
      const { sut } = makeSut();

      const result = await sut.load(accountId, date, carPlate);

      expect(result).toBeNull();
    });
  });

  describe("Cenário 5: Placa já em uso por outro usuário", () => {
    test("Deve lançar PlateInUseError quando a placa já está em uso por outro usuário", async () => {
      const { sut, checkPlateInUseRepositoryStub } = makeSut();
      const otherUserId = "other_user_id";
      jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse").mockResolvedValueOnce({
        accountId: otherUserId,
        serviceBasketId: "other_basket_id",
      });

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow(PlateInUseError);
    });

    test("Deve incluir a placa na mensagem de erro quando a placa já está em uso", async () => {
      const { sut, checkPlateInUseRepositoryStub } = makeSut();
      jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse").mockResolvedValueOnce({
        accountId: "other_user_id",
        serviceBasketId: "other_basket_id",
      });

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow(
        `PlateInUseError: A placa ${carPlate} já está em uso por outro usuário`
      );
    });

    test("Não deve lançar erro se a placa está em uso pelo próprio usuário", async () => {
      const { sut, checkPlateInUseRepositoryStub, loadUnassignedServiceBasketRepositoryStub } = makeSut();
      // A placa está em uso pelo próprio usuário que está fazendo a requisição
      jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse").mockResolvedValueOnce({
        accountId: accountId, // mesmo accountId
        serviceBasketId: "same_user_basket_id",
      });
      const unassignedBasket = makeServiceBasketModel({ id: "unassigned_basket_id", accountId: null });
      jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned").mockResolvedValueOnce(unassignedBasket);

      await expect(sut.load(accountId, date, carPlate)).resolves.not.toThrow();
    });

    test("Deve chamar checkPlateInUseRepository com os parâmetros corretos", async () => {
      const { sut, checkPlateInUseRepositoryStub } = makeSut();
      const checkPlateSpy = jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse");

      await sut.load(accountId, date, carPlate);

      expect(checkPlateSpy).toHaveBeenCalledWith(date, carPlate);
    });
  });

  describe("Cenário 6: Cesta não atribuída tem placa diferente (filtro de placa)", () => {
    test("Não deve atribuir cesta quando a placa não corresponde (loadOldestUnassigned retorna null)", async () => {
      const { sut, loadUnassignedServiceBasketRepositoryStub, assignServiceBasketToAccountRepositoryStub } = makeSut();
      // O repositório filtra por placa e não encontra nenhuma cesta com a placa informada
      jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned").mockResolvedValueOnce(null);
      const assignSpy = jest.spyOn(assignServiceBasketToAccountRepositoryStub, "assignToAccount");

      const result = await sut.load(accountId, date, carPlate);

      expect(assignSpy).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe("Ordem de execução", () => {
    test("Deve verificar primeiro se o usuário já tem uma cesta antes de verificar placa em uso", async () => {
      const { sut, loadServiceBasketByAccountAndDateRepositoryStub, checkPlateInUseRepositoryStub, checkShiftStartedRepositoryStub } = makeSut();
      const existingBasket = makeServiceBasketModel({ accountId });
      const loadSpy = jest.spyOn(loadServiceBasketByAccountAndDateRepositoryStub, "load").mockResolvedValueOnce(existingBasket);
      const checkPlateSpy = jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse");
      const checkShiftStartedSpy = jest.spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted");

      await sut.load(accountId, date, carPlate);

      expect(loadSpy).toHaveBeenCalled();
      expect(checkShiftStartedSpy).not.toHaveBeenCalled();
      expect(checkPlateSpy).not.toHaveBeenCalled();
    });

    test("Deve verificar se usuário já tem cesta (independente da placa) antes de verificar placa em uso", async () => {
      const { sut, checkShiftStartedRepositoryStub, checkPlateInUseRepositoryStub } = makeSut();
      const existingBasket = makeServiceBasketModel({ id: "existing_basket_id", accountId });
      jest.spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted").mockResolvedValueOnce(existingBasket);
      const checkPlateSpy = jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse");

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow(ServiceBasketAlreadyAssignedError);
      expect(checkPlateSpy).not.toHaveBeenCalled();
    });

    test("Deve verificar placa em uso antes de tentar atribuir cesta não alocada", async () => {
      const { sut, checkPlateInUseRepositoryStub, loadUnassignedServiceBasketRepositoryStub } = makeSut();
      jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse").mockResolvedValueOnce({
        accountId: "other_user_id",
        serviceBasketId: "other_basket_id",
      });
      const loadUnassignedSpy = jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned");

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow(PlateInUseError);
      expect(loadUnassignedSpy).not.toHaveBeenCalled();
    });
  });

  describe("Tratamento de erros dos repositórios", () => {
    test("Deve propagar erro quando loadServiceBasketByAccountAndDateRepository lança exceção", async () => {
      const { sut, loadServiceBasketByAccountAndDateRepositoryStub } = makeSut();
      jest.spyOn(loadServiceBasketByAccountAndDateRepositoryStub, "load").mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow("Database error");
    });

    test("Deve propagar erro quando checkShiftStartedRepository lança exceção", async () => {
      const { sut, checkShiftStartedRepositoryStub } = makeSut();
      jest.spyOn(checkShiftStartedRepositoryStub, "checkShiftStarted").mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow("Database error");
    });

    test("Deve propagar erro quando checkPlateInUseRepository lança exceção", async () => {
      const { sut, checkPlateInUseRepositoryStub } = makeSut();
      jest.spyOn(checkPlateInUseRepositoryStub, "checkPlateInUse").mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow("Database error");
    });

    test("Deve propagar erro quando loadUnassignedServiceBasketRepository lança exceção", async () => {
      const { sut, loadUnassignedServiceBasketRepositoryStub } = makeSut();
      jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned").mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow("Database error");
    });

    test("Deve propagar erro quando assignServiceBasketToAccountRepository lança exceção", async () => {
      const { sut, loadUnassignedServiceBasketRepositoryStub, assignServiceBasketToAccountRepositoryStub } = makeSut();
      const unassignedBasket = makeServiceBasketModel({ id: "unassigned_basket_id", accountId: null });
      jest.spyOn(loadUnassignedServiceBasketRepositoryStub, "loadOldestUnassigned").mockResolvedValueOnce(unassignedBasket);
      jest.spyOn(assignServiceBasketToAccountRepositoryStub, "assignToAccount").mockRejectedValueOnce(new Error("Database error"));

      await expect(sut.load(accountId, date, carPlate)).rejects.toThrow("Database error");
    });
  });
});
