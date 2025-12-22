import { DbDeleteChecklistTemplateField } from "./db-delete-checklist-template-field";
import { DeleteChecklistTemplateFieldRepository } from "../../../protocols/db/checklist/delete-checklist-template-field-repository";
import { ChecklistTemplateFieldModel } from "../../../../domain/models/checklist";

const makeChecklistTemplateFieldModel = (
  overrides: Partial<ChecklistTemplateFieldModel> = {}
): ChecklistTemplateFieldModel => ({
  id: "any_field_id",
  label: "Campo de Teste",
  fieldType: "TEXT",
  options: [],
  order: 1,
  checklistTemplateId: "any_template_id",
  createdAt: new Date("2024-01-15T10:00:00.000Z"),
  updatedAt: new Date("2024-01-15T10:00:00.000Z"),
  ...overrides,
});

const makeDeleteChecklistTemplateFieldRepository =
  (): DeleteChecklistTemplateFieldRepository => {
    class DeleteChecklistTemplateFieldRepositoryStub
      implements DeleteChecklistTemplateFieldRepository
    {
      async hasFieldResponses(): Promise<boolean> {
        return false;
      }

      async loadFieldById(): Promise<ChecklistTemplateFieldModel | null> {
        return makeChecklistTemplateFieldModel();
      }

      async delete(): Promise<void> {
        return;
      }
    }
    return new DeleteChecklistTemplateFieldRepositoryStub();
  };

interface SutTypes {
  sut: DbDeleteChecklistTemplateField;
  deleteChecklistTemplateFieldRepositoryStub: DeleteChecklistTemplateFieldRepository;
}

const makeSut = (): SutTypes => {
  const deleteChecklistTemplateFieldRepositoryStub =
    makeDeleteChecklistTemplateFieldRepository();
  const sut = new DbDeleteChecklistTemplateField(
    deleteChecklistTemplateFieldRepositoryStub
  );
  return {
    sut,
    deleteChecklistTemplateFieldRepositoryStub,
  };
};

describe("DbDeleteChecklistTemplateField", () => {
  describe("Deleção de Campo - Usuário Administrativo", () => {
    test("Deve verificar se campo existe e pertence ao contrato antes de deletar", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      const loadFieldByIdSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "loadFieldById"
      );

      await sut.delete("any_field_id", "any_contract_id");

      expect(loadFieldByIdSpy).toHaveBeenCalledWith(
        "any_field_id",
        "any_contract_id"
      );
    });

    test("Deve verificar se campo tem respostas antes de deletar", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      const hasFieldResponsesSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "hasFieldResponses"
      );

      await sut.delete("any_field_id", "any_contract_id");

      expect(hasFieldResponsesSpy).toHaveBeenCalledWith("any_field_id");
    });

    test("Deve chamar delete quando campo não tem respostas", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "delete"
      );

      await sut.delete("any_field_id", "any_contract_id");

      expect(deleteSpy).toHaveBeenCalledWith("any_field_id");
    });

    test("Deve lançar erro quando campo não é encontrado", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldRepositoryStub, "loadFieldById")
        .mockResolvedValueOnce(null);

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow("Checklist template field not found");
    });

    test("Deve lançar erro quando campo tem respostas vinculadas", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(
          deleteChecklistTemplateFieldRepositoryStub,
          "hasFieldResponses"
        )
        .mockResolvedValueOnce(true);

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow(
        "Cannot delete checklist template field with existing responses"
      );
    });

    test("Não deve chamar delete quando campo tem respostas", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(
          deleteChecklistTemplateFieldRepositoryStub,
          "hasFieldResponses"
        )
        .mockResolvedValueOnce(true);
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "delete"
      );

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow();

      expect(deleteSpy).not.toHaveBeenCalled();
    });

    test("Não deve chamar delete quando campo não é encontrado", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldRepositoryStub, "loadFieldById")
        .mockResolvedValueOnce(null);
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "delete"
      );

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow();

      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  describe("Deleção de Campo - Usuário Root", () => {
    test("Deve permitir root deletar campo sem validar contrato", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      const loadFieldByIdSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "loadFieldById"
      );
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "delete"
      );

      await sut.delete("any_field_id", undefined);

      expect(loadFieldByIdSpy).toHaveBeenCalledWith("any_field_id", undefined);
      expect(deleteSpy).toHaveBeenCalledWith("any_field_id");
    });

    test("Deve verificar respostas mesmo para usuário root", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      const hasFieldResponsesSpy = jest.spyOn(
        deleteChecklistTemplateFieldRepositoryStub,
        "hasFieldResponses"
      );

      await sut.delete("any_field_id", undefined);

      expect(hasFieldResponsesSpy).toHaveBeenCalledWith("any_field_id");
    });

    test("Deve lançar erro quando campo não é encontrado (root)", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldRepositoryStub, "loadFieldById")
        .mockResolvedValueOnce(null);

      await expect(sut.delete("any_field_id", undefined)).rejects.toThrow(
        "Checklist template field not found"
      );
    });

    test("Deve lançar erro quando campo tem respostas (root)", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(
          deleteChecklistTemplateFieldRepositoryStub,
          "hasFieldResponses"
        )
        .mockResolvedValueOnce(true);

      await expect(sut.delete("any_field_id", undefined)).rejects.toThrow(
        "Cannot delete checklist template field with existing responses"
      );
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldRepositoryStub, "delete")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow("Database error");
    });

    test("Deve propagar erro quando loadFieldById lança exceção", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateFieldRepositoryStub, "loadFieldById")
        .mockRejectedValueOnce(new Error("Database connection error"));

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow("Database connection error");
    });

    test("Deve propagar erro quando hasFieldResponses lança exceção", async () => {
      const { sut, deleteChecklistTemplateFieldRepositoryStub } = makeSut();
      jest
        .spyOn(
          deleteChecklistTemplateFieldRepositoryStub,
          "hasFieldResponses"
        )
        .mockRejectedValueOnce(new Error("Query error"));

      await expect(
        sut.delete("any_field_id", "any_contract_id")
      ).rejects.toThrow("Query error");
    });
  });
});



