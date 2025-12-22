import { DbCreateChecklistResponse } from "./db-create-checklist-response";
import { CreateChecklistResponseRepository } from "../../protocols/db/checklist/create-checklist-response-repository";
import { ChecklistResponseModel } from "../../../domain/models/checklist";
import { CreateChecklistResponseInput } from "../../../domain/usecases/create-checklist-response";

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

const makeCreateChecklistResponseInput = (
  overrides: Partial<CreateChecklistResponseInput> = {}
): CreateChecklistResponseInput => ({
  checklistTemplateId: "any_template_id",
  accountId: "any_account_id",
  contractId: "any_contract_id",
  orderId: null,
  serviceBasketId: "any_basket_id",
  fieldResponses: [
    {
      checklistTemplateFieldId: "field_1",
      value: "true",
    },
  ],
  ...overrides,
});

const makeCreateChecklistResponseRepository =
  (): CreateChecklistResponseRepository => {
    class CreateChecklistResponseRepositoryStub
      implements CreateChecklistResponseRepository
    {
      async createChecklistResponse(): Promise<ChecklistResponseModel> {
        return makeChecklistResponseModel();
      }
    }
    return new CreateChecklistResponseRepositoryStub();
  };

interface SutTypes {
  sut: DbCreateChecklistResponse;
  createChecklistResponseRepositoryStub: CreateChecklistResponseRepository;
}

const makeSut = (): SutTypes => {
  const createChecklistResponseRepositoryStub =
    makeCreateChecklistResponseRepository();
  const sut = new DbCreateChecklistResponse(createChecklistResponseRepositoryStub);
  return {
    sut,
    createChecklistResponseRepositoryStub,
  };
};

describe("DbCreateChecklistResponse", () => {
  describe("Criação de Resposta", () => {
    test("Deve chamar repositório com dados corretos", async () => {
      const { sut, createChecklistResponseRepositoryStub } = makeSut();
      const createSpy = jest.spyOn(
        createChecklistResponseRepositoryStub,
        "createChecklistResponse"
      );
      const responseData = makeCreateChecklistResponseInput();

      await sut.create(responseData);

      expect(createSpy).toHaveBeenCalledWith(responseData);
    });

    test("Deve retornar resposta criada com sucesso", async () => {
      const { sut } = makeSut();
      const responseData = makeCreateChecklistResponseInput();

      const result = await sut.create(responseData);

      expect(result).toBeDefined();
      expect(result.id).toBe("any_response_id");
      expect(result.checklistTemplateId).toBe("any_template_id");
      expect(result.accountId).toBe("any_account_id");
    });

    test("Deve retornar resposta com fieldResponses", async () => {
      const { sut } = makeSut();
      const responseData = makeCreateChecklistResponseInput();

      const result = await sut.create(responseData);

      expect(result.fieldResponses).toBeDefined();
      expect(result.fieldResponses?.length).toBe(1);
      expect(result.fieldResponses?.[0].value).toBe("true");
    });

    test("Deve aceitar orderId para checklists de serviço", async () => {
      const { sut, createChecklistResponseRepositoryStub } = makeSut();
      jest
        .spyOn(createChecklistResponseRepositoryStub, "createChecklistResponse")
        .mockResolvedValueOnce(
          makeChecklistResponseModel({
            orderId: "any_order_id",
            serviceBasketId: null,
          })
        );
      const responseData = makeCreateChecklistResponseInput({
        orderId: "any_order_id",
        serviceBasketId: null,
      });

      const result = await sut.create(responseData);

      expect(result.orderId).toBe("any_order_id");
      expect(result.serviceBasketId).toBeNull();
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, createChecklistResponseRepositoryStub } = makeSut();
      jest
        .spyOn(createChecklistResponseRepositoryStub, "createChecklistResponse")
        .mockRejectedValueOnce(new Error("Database error"));
      const responseData = makeCreateChecklistResponseInput();

      await expect(sut.create(responseData)).rejects.toThrow("Database error");
    });

    test("Deve propagar erro de template não encontrado", async () => {
      const { sut, createChecklistResponseRepositoryStub } = makeSut();
      jest
        .spyOn(createChecklistResponseRepositoryStub, "createChecklistResponse")
        .mockRejectedValueOnce(new Error("Checklist template not found"));
      const responseData = makeCreateChecklistResponseInput();

      await expect(sut.create(responseData)).rejects.toThrow(
        "Checklist template not found"
      );
    });

    test("Deve propagar erro de vinculação incorreta para SHIFT_START", async () => {
      const { sut, createChecklistResponseRepositoryStub } = makeSut();
      jest
        .spyOn(createChecklistResponseRepositoryStub, "createChecklistResponse")
        .mockRejectedValueOnce(
          new Error("SHIFT_START checklists must be linked to a serviceBasketId")
        );
      const responseData = makeCreateChecklistResponseInput({
        serviceBasketId: null,
      });

      await expect(sut.create(responseData)).rejects.toThrow(
        "SHIFT_START checklists must be linked to a serviceBasketId"
      );
    });
  });
});



