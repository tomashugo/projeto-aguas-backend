import { CreateChecklistTemplateController } from "./create-checklist-template-controller";
import { CreateChecklistTemplate } from "../../../domain/usecases/create-checklist-template";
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

const makeCreateChecklistTemplate = (): CreateChecklistTemplate => {
  class CreateChecklistTemplateStub implements CreateChecklistTemplate {
    async create(): Promise<ChecklistTemplateModel> {
      return makeChecklistTemplateModel();
    }
  }
  return new CreateChecklistTemplateStub();
};

interface SutTypes {
  sut: CreateChecklistTemplateController;
  createChecklistTemplateStub: CreateChecklistTemplate;
}

const makeSut = (): SutTypes => {
  const createChecklistTemplateStub = makeCreateChecklistTemplate();
  const sut = new CreateChecklistTemplateController(createChecklistTemplateStub);
  return {
    sut,
    createChecklistTemplateStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    userContractId: "any_contract_id",
  },
  body: {
    name: "Checklist de Início de Turno",
    triggerMoment: "SHIFT_START",
    isRequired: true,
    fields: [
      {
        label: "Veículo está limpo?",
        fieldType: "BOOLEAN",
        order: 1,
      },
    ],
  },
  ...overrides,
});

describe("CreateChecklistTemplateController", () => {
  describe("Criação de Template", () => {
    test("Deve retornar 200 com template criado", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toBeDefined();
      expect(httpResponse.body.id).toBeDefined();
    });

    test("Deve chamar createChecklistTemplate.create com dados corretos", async () => {
      const { sut, createChecklistTemplateStub } = makeSut();
      const createSpy = jest.spyOn(createChecklistTemplateStub, "create");
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Checklist de Início de Turno",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          contractId: "any_contract_id",
        })
      );
    });

    test("Deve usar contractId do token (userContractId)", async () => {
      const { sut, createChecklistTemplateStub } = makeSut();
      const createSpy = jest.spyOn(createChecklistTemplateStub, "create");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "contract_from_token",
        },
      });

      await sut.handle(httpRequest);

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "contract_from_token",
        })
      );
    });
  });

  describe("Validações", () => {
    test("Deve retornar 400 quando name não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [{ label: "Campo", fieldType: "BOOLEAN", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("name");
    });

    test("Deve retornar 400 quando triggerMoment não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          name: "Checklist",
          isRequired: true,
          fields: [{ label: "Campo", fieldType: "BOOLEAN", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("triggerMoment");
    });

    test("Deve retornar 400 quando fields não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("fields");
    });

    test("Deve retornar 400 quando fields é array vazio", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });

    test("Deve retornar 400 quando campo LIST não tem options", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [{ label: "Campo", fieldType: "LIST", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("LIST");
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 500 quando usecase lança exceção", async () => {
      const { sut, createChecklistTemplateStub } = makeSut();
      jest
        .spyOn(createChecklistTemplateStub, "create")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });

    test("Deve retornar 400 quando triggerMoment é inválido", async () => {
      const { sut, createChecklistTemplateStub } = makeSut();
      jest
        .spyOn(createChecklistTemplateStub, "create")
        .mockRejectedValueOnce(new Error("Invalid triggerMoment"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });
  });
});



