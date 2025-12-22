import { DeleteChecklistTemplateFieldController } from "./delete-checklist-template-field-controller";
import { DeleteChecklistTemplateField } from "../../../domain/usecases/delete-checklist-template-field";
import { HttpRequest } from "../../protocols";

const makeDeleteChecklistTemplateField = (): DeleteChecklistTemplateField => {
  class DeleteChecklistTemplateFieldStub
    implements DeleteChecklistTemplateField
  {
    async delete(): Promise<void> {
      return;
    }
  }
  return new DeleteChecklistTemplateFieldStub();
};

interface SutTypes {
  sut: DeleteChecklistTemplateFieldController;
  deleteChecklistTemplateFieldStub: DeleteChecklistTemplateField;
}

const makeSut = (): SutTypes => {
  const deleteChecklistTemplateFieldStub = makeDeleteChecklistTemplateField();
  const sut = new DeleteChecklistTemplateFieldController(
    deleteChecklistTemplateFieldStub
  );
  return {
    sut,
    deleteChecklistTemplateFieldStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    id: "any_field_id",
    userContractId: "any_contract_id",
    root: "false",
  },
  ...overrides,
});

describe("DeleteChecklistTemplateFieldController", () => {
  describe("Deleção de Campo - Usuário Administrativo", () => {
    test("Deve retornar 200 com mensagem de sucesso", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toEqual({
        message: "Checklist template field deleted successfully",
      });
    });

    test("Deve chamar deleteChecklistTemplateField.delete com id e contractId corretos", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      const deleteSpy = jest.spyOn(deleteChecklistTemplateFieldStub, "delete");
      const httpRequest = makeFakeRequest({
        params: {
          id: "field_id_123",
          userContractId: "contract_id_456",
          root: "false",
        },
      });

      await sut.handle(httpRequest);

      expect(deleteSpy).toHaveBeenCalledWith("field_id_123", "contract_id_456");
    });

    test("Deve usar userContractId quando não é root", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      const deleteSpy = jest.spyOn(deleteChecklistTemplateFieldStub, "delete");
      const httpRequest = makeFakeRequest({
        params: {
          id: "any_field_id",
          userContractId: "user_contract_from_token",
          root: "false",
        },
      });

      await sut.handle(httpRequest);

      expect(deleteSpy).toHaveBeenCalledWith(
        "any_field_id",
        "user_contract_from_token"
      );
    });
  });

  describe("Deleção de Campo - Usuário Root", () => {
    test("Deve retornar 200 quando usuário é root", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          id: "any_field_id",
          userContractId: "any_contract_id",
          root: "true",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toEqual({
        message: "Checklist template field deleted successfully",
      });
    });

    test("Deve passar undefined como contractId quando usuário é root", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      const deleteSpy = jest.spyOn(deleteChecklistTemplateFieldStub, "delete");
      const httpRequest = makeFakeRequest({
        params: {
          id: "any_field_id",
          userContractId: "any_contract_id",
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(deleteSpy).toHaveBeenCalledWith("any_field_id", undefined);
    });

    test("Deve permitir root deletar mesmo sem userContractId", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      const deleteSpy = jest.spyOn(deleteChecklistTemplateFieldStub, "delete");
      const httpRequest = makeFakeRequest({
        params: {
          id: "any_field_id",
          userContractId: "",
          root: "true",
        },
      });

      await sut.handle(httpRequest);

      expect(deleteSpy).toHaveBeenCalledWith("any_field_id", undefined);
    });
  });

  describe("Validações", () => {
    test("Deve retornar 400 quando id não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "any_contract_id",
          root: "false",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("id is required");
    });

    test("Deve retornar 400 quando userContractId não é fornecido e não é root", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          id: "any_field_id",
          userContractId: "",
          root: "false",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("userContractId is required");
    });

    test("Não deve retornar erro quando userContractId não é fornecido mas é root", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          id: "any_field_id",
          userContractId: "",
          root: "true",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
    });
  });

  describe("Tratamento de Erros", () => {
    test("Deve retornar 400 quando campo não é encontrado", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldStub, "delete")
        .mockRejectedValueOnce(new Error("Checklist template field not found"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe(
        "Checklist template field not found"
      );
    });

    test("Deve retornar 400 quando campo tem respostas vinculadas", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldStub, "delete")
        .mockRejectedValueOnce(
          new Error(
            "Cannot delete checklist template field with existing responses"
          )
        );
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe(
        "Cannot delete checklist template field with existing responses"
      );
    });

    test("Deve retornar 500 quando usecase lança exceção genérica", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldStub, "delete")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });

    test("Deve retornar 500 quando erro não é instância de Error", async () => {
      const { sut, deleteChecklistTemplateFieldStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldStub, "delete")
        .mockRejectedValueOnce("String error");
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });
  });
});



