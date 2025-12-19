import { DbDeleteChecklistTemplate } from "./db-delete-checklist-template";
import { DeleteChecklistTemplateRepository } from "../../protocols/db/checklist/delete-checklist-template-repository";

const makeDeleteChecklistTemplateRepository =
  (): DeleteChecklistTemplateRepository => {
    class DeleteChecklistTemplateRepositoryStub
      implements DeleteChecklistTemplateRepository
    {
      async delete(): Promise<void> {
        return;
      }

      async hasResponses(): Promise<boolean> {
        return false;
      }
    }
    return new DeleteChecklistTemplateRepositoryStub();
  };

interface SutTypes {
  sut: DbDeleteChecklistTemplate;
  deleteChecklistTemplateRepositoryStub: DeleteChecklistTemplateRepository;
}

const makeSut = (): SutTypes => {
  const deleteChecklistTemplateRepositoryStub =
    makeDeleteChecklistTemplateRepository();
  const sut = new DbDeleteChecklistTemplate(deleteChecklistTemplateRepositoryStub);
  return {
    sut,
    deleteChecklistTemplateRepositoryStub,
  };
};

describe("DbDeleteChecklistTemplate", () => {
  describe("Deleção de Template", () => {
    test("Deve verificar se template tem respostas antes de deletar", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      const hasResponsesSpy = jest.spyOn(
        deleteChecklistTemplateRepositoryStub,
        "hasResponses"
      );

      await sut.delete("any_template_id", "any_contract_id");

      expect(hasResponsesSpy).toHaveBeenCalledWith("any_template_id");
    });

    test("Deve chamar delete quando template não tem respostas", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateRepositoryStub,
        "delete"
      );

      await sut.delete("any_template_id", "any_contract_id");

      expect(deleteSpy).toHaveBeenCalledWith("any_template_id", "any_contract_id");
    });

    test("Deve chamar delete sem contractId para usuários root", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateRepositoryStub,
        "delete"
      );

      await sut.delete("any_template_id", undefined);

      expect(deleteSpy).toHaveBeenCalledWith("any_template_id", undefined);
    });

    test("Deve lançar erro quando template tem respostas vinculadas", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateRepositoryStub, "hasResponses")
        .mockResolvedValueOnce(true);

      await expect(
        sut.delete("any_template_id", "any_contract_id")
      ).rejects.toThrow("Cannot delete checklist template with existing responses");
    });

    test("Não deve chamar delete quando template tem respostas", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateRepositoryStub, "hasResponses")
        .mockResolvedValueOnce(true);
      const deleteSpy = jest.spyOn(
        deleteChecklistTemplateRepositoryStub,
        "delete"
      );

      await expect(
        sut.delete("any_template_id", "any_contract_id")
      ).rejects.toThrow();

      expect(deleteSpy).not.toHaveBeenCalled();
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando repositório lança exceção", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateRepositoryStub, "delete")
        .mockRejectedValueOnce(new Error("Database error"));

      await expect(
        sut.delete("any_template_id", "any_contract_id")
      ).rejects.toThrow("Database error");
    });

    test("Deve propagar erro quando template não é encontrado", async () => {
      const { sut, deleteChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(deleteChecklistTemplateRepositoryStub, "delete")
        .mockRejectedValueOnce(new Error("Checklist template not found"));

      await expect(
        sut.delete("any_template_id", "any_contract_id")
      ).rejects.toThrow("Checklist template not found");
    });
  });
});

