import { AppListChecklistTemplateController } from "./list-checklist-template-controller";
import { ListChecklistTemplate } from "../../../domain/usecases/list-checklist-template";
import { ChecklistTemplateModel } from "../../../domain/models/checklist";
import { HttpRequest } from "../../protocols";

const makeChecklistTemplateModel = (
  overrides: Partial<ChecklistTemplateModel> = {}
): ChecklistTemplateModel => ({
  id: "any_template_id",
  name: "Checklist de Início de Turno",
  triggerMoment: "SHIFT_START",
  isRequired: true,
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T10:00:00.000Z"),
  updatedAt: new Date("2024-01-15T10:00:00.000Z"),
  fields: [
    {
      id: "field_1",
      label: "Veículo está limpo?",
      fieldType: "BOOLEAN",
      options: [],
      order: 1,
      checklistTemplateId: "any_template_id",
      createdAt: new Date("2024-01-15T10:00:00.000Z"),
      updatedAt: new Date("2024-01-15T10:00:00.000Z"),
    },
  ],
  ...overrides,
});

const makeListChecklistTemplate = (): ListChecklistTemplate => {
  class ListChecklistTemplateStub implements ListChecklistTemplate {
    async list(): Promise<ChecklistTemplateModel[]> {
      return [makeChecklistTemplateModel()];
    }
  }
  return new ListChecklistTemplateStub();
};

interface SutTypes {
  sut: AppListChecklistTemplateController;
  listChecklistTemplateStub: ListChecklistTemplate;
}

const makeSut = (): SutTypes => {
  const listChecklistTemplateStub = makeListChecklistTemplate();
  const sut = new AppListChecklistTemplateController(listChecklistTemplateStub);
  return {
    sut,
    listChecklistTemplateStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    userContractId: "any_contract_id",
    triggerMoment: "SHIFT_START",
  },
  body: {},
  ...overrides,
});

describe("AppListChecklistTemplateController", () => {
  describe("Listagem de Templates", () => {
    test("Deve retornar 200 com lista de templates", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.checklistTemplates).toBeDefined();
      expect(httpResponse.body.checklistTemplates.length).toBe(1);
    });

    test("Deve chamar listChecklistTemplate.list com contractId do token", async () => {
      const { sut, listChecklistTemplateStub } = makeSut();
      const listSpy = jest.spyOn(listChecklistTemplateStub, "list");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "contract_from_token",
          triggerMoment: "SHIFT_START",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "contract_from_token",
          triggerMoment: "SHIFT_START",
        })
      );
    });

    test("Deve usar triggerMoment de params (query string)", async () => {
      const { sut, listChecklistTemplateStub } = makeSut();
      const listSpy = jest.spyOn(listChecklistTemplateStub, "list");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "any_contract_id",
          triggerMoment: "BEFORE_SERVICE",
        },
      });

      await sut.handle(httpRequest);

      expect(listSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          triggerMoment: "BEFORE_SERVICE",
        })
      );
    });

    test("Deve retornar 400 quando triggerMoment não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "any_contract_id",
          // triggerMoment ausente
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("triggerMoment");
    });

    test("Deve retornar lista vazia quando não há templates", async () => {
      const { sut, listChecklistTemplateStub } = makeSut();
      jest.spyOn(listChecklistTemplateStub, "list").mockResolvedValueOnce([]);
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body.checklistTemplates).toEqual([]);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, listChecklistTemplateStub } = makeSut();
      jest
        .spyOn(listChecklistTemplateStub, "list")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});



