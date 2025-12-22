import { AppCreateChecklistResponseController } from "./create-checklist-response-controller";
import { CreateChecklistResponse } from "../../../domain/usecases/create-checklist-response";
import { ChecklistResponseModel } from "../../../domain/models/checklist";
import { HttpRequest } from "../../protocols";

const makeChecklistResponseModel = (
  overrides: Partial<ChecklistResponseModel> = {}
): ChecklistResponseModel => ({
  id: "any_response_id",
  checklistTemplateId: "any_template_id",
  accountId: "any_account_id",
  orderId: null,
  serviceBasketId: "any_basket_id",
  contractId: "any_contract_id",
  createdAt: new Date("2024-01-15T08:00:00.000Z"),
  updatedAt: new Date("2024-01-15T08:00:00.000Z"),
  fieldResponses: [
    {
      id: "field_response_1",
      value: "true",
      checklistResponseId: "any_response_id",
      checklistTemplateFieldId: "field_1",
      createdAt: new Date("2024-01-15T08:00:00.000Z"),
      updatedAt: new Date("2024-01-15T08:00:00.000Z"),
    },
  ],
  ...overrides,
});

const makeCreateChecklistResponse = (): CreateChecklistResponse => {
  class CreateChecklistResponseStub implements CreateChecklistResponse {
    async create(): Promise<ChecklistResponseModel> {
      return makeChecklistResponseModel();
    }
  }
  return new CreateChecklistResponseStub();
};

interface SutTypes {
  sut: AppCreateChecklistResponseController;
  createChecklistResponseStub: CreateChecklistResponse;
}

const makeSut = (): SutTypes => {
  const createChecklistResponseStub = makeCreateChecklistResponse();
  const sut = new AppCreateChecklistResponseController(createChecklistResponseStub);
  return {
    sut,
    createChecklistResponseStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    accountId: "any_account_id",
    userContractId: "any_contract_id",
  },
  body: {
    checklistTemplateId: "any_template_id",
    serviceBasketId: "any_basket_id",
    orderId: null,
    fieldResponses: [
      {
        checklistTemplateFieldId: "field_1",
        value: "true",
      },
    ],
  },
  ...overrides,
});

describe("AppCreateChecklistResponseController", () => {
  describe("Criação de Resposta", () => {
    test("Deve retornar 200 com resposta criada", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toBeDefined();
      expect(httpResponse.body.id).toBeDefined();
    });

    test("Deve chamar createChecklistResponse.create com dados corretos", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      const createSpy = jest.spyOn(createChecklistResponseStub, "create");
      const httpRequest = makeFakeRequest();

      await sut.handle(httpRequest);

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          checklistTemplateId: "any_template_id",
          accountId: "any_account_id",
          contractId: "any_contract_id",
          serviceBasketId: "any_basket_id",
        })
      );
    });

    test("Deve usar accountId e contractId do token", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      const createSpy = jest.spyOn(createChecklistResponseStub, "create");
      const httpRequest = makeFakeRequest({
        params: {
          accountId: "operator_account_id",
          userContractId: "operator_contract_id",
        },
      });

      await sut.handle(httpRequest);

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          accountId: "operator_account_id",
          contractId: "operator_contract_id",
        })
      );
    });

    test("Deve converter valores de fieldResponses para string", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      const createSpy = jest.spyOn(createChecklistResponseStub, "create");
      const httpRequest = makeFakeRequest({
        body: {
          checklistTemplateId: "any_template_id",
          serviceBasketId: "any_basket_id",
          fieldResponses: [
            {
              checklistTemplateFieldId: "field_1",
              value: true, // boolean que deve ser convertido
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fieldResponses: [
            {
              checklistTemplateFieldId: "field_1",
              value: "true",
            },
          ],
        })
      );
    });
  });

  describe("Validações", () => {
    test("Deve retornar 400 quando checklistTemplateId não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          serviceBasketId: "any_basket_id",
          fieldResponses: [{ checklistTemplateFieldId: "field_1", value: "true" }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("checklistTemplateId");
    });

    test("Deve retornar 400 quando fieldResponses não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          checklistTemplateId: "any_template_id",
          serviceBasketId: "any_basket_id",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("fieldResponses");
    });

    test("Deve retornar 400 quando fieldResponse não tem checklistTemplateFieldId", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          checklistTemplateId: "any_template_id",
          serviceBasketId: "any_basket_id",
          fieldResponses: [{ value: "true" }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("checklistTemplateFieldId");
    });

    test("Deve retornar 400 quando fieldResponse não tem value", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          checklistTemplateId: "any_template_id",
          serviceBasketId: "any_basket_id",
          fieldResponses: [{ checklistTemplateFieldId: "field_1" }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("value");
    });
  });

  describe("Tratamento de Erros de Negócio", () => {
    test("Deve retornar 400 quando template não é encontrado", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      jest
        .spyOn(createChecklistResponseStub, "create")
        .mockRejectedValueOnce(new Error("Checklist template not found"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });

    test("Deve retornar 400 quando SHIFT_START não tem serviceBasketId", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      jest
        .spyOn(createChecklistResponseStub, "create")
        .mockRejectedValueOnce(
          new Error("SHIFT_START checklists must be linked to a serviceBasketId")
        );
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });

    test("Deve retornar 400 quando há campos faltando", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      jest
        .spyOn(createChecklistResponseStub, "create")
        .mockRejectedValueOnce(new Error("Missing required field responses"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
    });
  });

  describe("Tratamento de Erros de Sistema", () => {
    test("Deve retornar 500 quando usecase lança exceção inesperada", async () => {
      const { sut, createChecklistResponseStub } = makeSut();
      jest
        .spyOn(createChecklistResponseStub, "create")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});



