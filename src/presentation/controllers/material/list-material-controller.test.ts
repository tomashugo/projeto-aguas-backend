import { ListMaterialController } from "./list-material-controller";
import { ListMaterial } from "../../../domain/usecases/list-material";
import { MaterialModel } from "../../../domain/models/material";
import { HttpRequest } from "../../protocols";

const makeMaterialModel = (overrides: Partial<MaterialModel> = {}): MaterialModel => ({
  id: "any_material_id",
  name: "Material Name",
  description: "Material Description",
  unit: "UN",
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T00:00:00.000Z"),
  updatedAt: new Date("2024-01-15T00:00:00.000Z"),
  contract: {
    id: "any_contract_id",
    number: "CONTRACT-001",
    contractor: "any_contractor",
  },
  ...overrides,
});

const makeListMaterial = (): ListMaterial => {
  class ListMaterialStub implements ListMaterial {
    async list(contractId?: string): Promise<MaterialModel[]> {
      return [makeMaterialModel()];
    }
  }
  return new ListMaterialStub();
};

interface SutTypes {
  sut: ListMaterialController;
  listMaterialStub: ListMaterial;
}

const makeSut = (): SutTypes => {
  const listMaterialStub = makeListMaterial();
  const sut = new ListMaterialController(listMaterialStub);
  return {
    sut,
    listMaterialStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    filterContractId: "any_contract_id",
  },
  body: {},
  ...overrides,
});

describe("ListMaterialController", () => {
  describe("Listagem de Materiais", () => {
    test("Deve retornar 200 com lista de materiais", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.materials).toBeDefined();
      expect(Array.isArray(httpResponse.body.materials)).toBe(true);
    });

    test("Deve chamar listMaterial.list com filterContractId correto", async () => {
      const { sut, listMaterialStub } = makeSut();
      const listSpy = jest.spyOn(listMaterialStub, "list");
      const httpRequest = makeFakeRequest({
        params: { filterContractId: "specific_contract_id" },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith("specific_contract_id");
    });

    test("Deve chamar listMaterial.list sem contractId quando filterContractId não é fornecido", async () => {
      const { sut, listMaterialStub } = makeSut();
      const listSpy = jest.spyOn(listMaterialStub, "list");
      const httpRequest = makeFakeRequest({
        params: {},
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe("Isolamento por Contrato", () => {
    test("Usuário Admin deve ver apenas materiais do próprio contrato", async () => {
      const { sut, listMaterialStub } = makeSut();
      const listSpy = jest.spyOn(listMaterialStub, "list");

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

    test("Usuário Root pode ver materiais de todos os contratos", async () => {
      const { sut, listMaterialStub } = makeSut();
      const listSpy = jest.spyOn(listMaterialStub, "list");

      // Simula um usuário root sem filtro de contrato
      const httpRequest = makeFakeRequest({
        params: {
          filterContractId: "", // Root pode ver todos
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      // Quando filterContractId é vazio, deve listar todos os materiais
      expect(listSpy).toHaveBeenCalledWith("");
    });

    test("Usuário Root pode filtrar por contrato específico se desejar", async () => {
      const { sut, listMaterialStub } = makeSut();
      const listSpy = jest.spyOn(listMaterialStub, "list");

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

    test("Cada contrato deve ter seus próprios materiais isolados", async () => {
      const { sut, listMaterialStub } = makeSut();

      // Materiais do contrato A
      const materialsContractA = [
        makeMaterialModel({ id: "mat_1", name: "Material A1", contractId: "contract_A" }),
        makeMaterialModel({ id: "mat_2", name: "Material A2", contractId: "contract_A" }),
      ];

      // Materiais do contrato B
      const materialsContractB = [
        makeMaterialModel({ id: "mat_3", name: "Material B1", contractId: "contract_B" }),
      ];

      // Teste para contrato A
      jest.spyOn(listMaterialStub, "list").mockResolvedValueOnce(materialsContractA);
      const httpRequestA = makeFakeRequest({
        params: { filterContractId: "contract_A" },
      });
      const responseA = await sut.handle(httpRequestA);
      expect(responseA.body.materials).toHaveLength(2);

      // Teste para contrato B
      jest.spyOn(listMaterialStub, "list").mockResolvedValueOnce(materialsContractB);
      const httpRequestB = makeFakeRequest({
        params: { filterContractId: "contract_B" },
      });
      const responseB = await sut.handle(httpRequestB);
      expect(responseB.body.materials).toHaveLength(1);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listMaterialStub } = makeSut();
      jest.spyOn(listMaterialStub, "list").mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });

  describe("Estrutura de Resposta", () => {
    test("Deve retornar materiais com estrutura correta", async () => {
      const { sut, listMaterialStub } = makeSut();
      const material = makeMaterialModel({
        id: "test_id",
        name: "Test Material",
        description: "Test Description",
        unit: "KG",
      });
      jest.spyOn(listMaterialStub, "list").mockResolvedValueOnce([material]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.body.materials[0]).toMatchObject({
        id: "test_id",
        name: "Test Material",
        description: "Test Description",
        unit: "KG",
      });
    });
  });
});







