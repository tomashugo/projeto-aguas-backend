import { ListTeamController } from "./list-team-controller";
import { ListTeam } from "../../../domain/usecases/list-team";
import { TeamModel } from "../../../domain/models/team";
import { HttpRequest } from "../../protocols";

const makeTeamModel = (overrides: Partial<TeamModel> = {}): TeamModel => ({
  id: "any_team_id",
  identifier: "TEAM-001",
  carPlate: "ABC1234",
  skillId: "any_skill_id",
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T00:00:00.000Z"),
  updatedAt: new Date("2024-01-15T00:00:00.000Z"),
  contract: {
    id: "any_contract_id",
    number: "CONTRACT-001",
    contractor: "any_contractor",
  },
  skill: {
    id: "any_skill_id",
    name: "any_skill",
    monthlyCost: 1000,
  },
  ...overrides,
});

const makeListTeam = (): ListTeam => {
  class ListTeamStub implements ListTeam {
    async list(contractId?: string): Promise<TeamModel[]> {
      return [makeTeamModel()];
    }
  }
  return new ListTeamStub();
};

interface SutTypes {
  sut: ListTeamController;
  listTeamStub: ListTeam;
}

const makeSut = (): SutTypes => {
  const listTeamStub = makeListTeam();
  const sut = new ListTeamController(listTeamStub);
  return {
    sut,
    listTeamStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    filterContractId: "any_contract_id",
  },
  body: {},
  ...overrides,
});

describe("ListTeamController", () => {
  describe("Listagem de Equipes", () => {
    test("Deve retornar 200 com lista de equipes", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.teams).toBeDefined();
      expect(Array.isArray(httpResponse.body.teams)).toBe(true);
    });

    test("Deve chamar listTeam.list com filterContractId correto", async () => {
      const { sut, listTeamStub } = makeSut();
      const listSpy = jest.spyOn(listTeamStub, "list");
      const httpRequest = makeFakeRequest({
        params: { filterContractId: "specific_contract_id" },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("specific_contract_id");
    });

    test("Deve chamar listTeam.list sem contractId quando filterContractId não é fornecido", async () => {
      const { sut, listTeamStub } = makeSut();
      const listSpy = jest.spyOn(listTeamStub, "list");
      const httpRequest = makeFakeRequest({
        params: {},
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Isolamento por Contrato", () => {
    test("Usuário Admin deve ver apenas equipes do próprio contrato", async () => {
      const { sut, listTeamStub } = makeSut();
      const listSpy = jest.spyOn(listTeamStub, "list");

      // Simula um usuário admin com contrato específico
      const httpRequest = makeFakeRequest({
        params: {
          filterContractId: "admin_contract_123",
          userContractId: "admin_contract_123",
          root: "false",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("admin_contract_123");
    });

    test("Usuário Root pode ver equipes de todos os contratos", async () => {
      const { sut, listTeamStub } = makeSut();
      const listSpy = jest.spyOn(listTeamStub, "list");

      // Simula um usuário root sem filtro de contrato
      const httpRequest = makeFakeRequest({
        params: {
          filterContractId: "", // Root pode ver todos
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      // Quando filterContractId é vazio, deve listar todas as equipes
      expect(listSpy).toHaveBeenCalledWith("");
    });

    test("Usuário Root pode filtrar por contrato específico se desejar", async () => {
      const { sut, listTeamStub } = makeSut();
      const listSpy = jest.spyOn(listTeamStub, "list");

      // Simula um usuário root filtrando por contrato específico
      const httpRequest = makeFakeRequest({
        params: {
          filterContractId: "specific_contract_xyz",
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("specific_contract_xyz");
    });
  });

  describe("Serialização de Equipes", () => {
    test("Deve serializar skill corretamente quando monthlyCost é definido", async () => {
      const { sut, listTeamStub } = makeSut();
      const teamWithCost = makeTeamModel({
        skill: { id: "skill_id", name: "Skill Name", monthlyCost: 5000 },
      });
      jest.spyOn(listTeamStub, "list").mockResolvedValueOnce([teamWithCost]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.body.teams[0].skill).toEqual({
        name: "Skill Name",
        monthlyCost: 5000,
      });
    });

    test("Deve serializar skill corretamente quando monthlyCost é null", async () => {
      const { sut, listTeamStub } = makeSut();
      const teamWithoutCost = makeTeamModel({
        skill: { id: "skill_id", name: "Skill Name", monthlyCost: null },
      });
      jest.spyOn(listTeamStub, "list").mockResolvedValueOnce([teamWithoutCost]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.body.teams[0].skill).toEqual({
        name: "Skill Name",
      });
    });

    test("Deve serializar skill corretamente quando monthlyCost é undefined", async () => {
      const { sut, listTeamStub } = makeSut();
      const teamWithoutCost = makeTeamModel({
        skill: { id: "skill_id", name: "Skill Name", monthlyCost: undefined },
      });
      jest.spyOn(listTeamStub, "list").mockResolvedValueOnce([teamWithoutCost]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.body.teams[0].skill).toEqual({
        name: "Skill Name",
      });
    });

    test("Deve manter skill null quando equipe não tem skill", async () => {
      const { sut, listTeamStub } = makeSut();
      const teamWithoutSkill = makeTeamModel({
        skill: null,
        skillId: null,
      });
      jest.spyOn(listTeamStub, "list").mockResolvedValueOnce([teamWithoutSkill]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.body.teams[0].skill).toBeNull();
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listTeamStub } = makeSut();
      jest.spyOn(listTeamStub, "list").mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});







