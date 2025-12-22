import { DbEditChecklistTemplate } from "./db-edit-checklist-template";
import { EditChecklistTemplateRepository } from "../../protocols/db/checklist/edit-checklist-template-repository";
import { ChecklistTemplateModel } from "../../../domain/models/checklist";
import { EditChecklistTemplateInput } from "../../../domain/usecases/edit-checklist-template";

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
      label: "Campo 1",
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

const makeEditChecklistTemplateInput = (
  overrides: Partial<EditChecklistTemplateInput> = {}
): EditChecklistTemplateInput => ({
  id: "any_template_id",
  name: "Checklist Atualizado",
  triggerMoment: "SHIFT_START",
  isRequired: false,
  contractId: "any_contract_id",
  fields: [
    {
      label: "Campo Atualizado",
      fieldType: "BOOLEAN",
      options: [],
      order: 1,
    },
  ],
  ...overrides,
});

const makeEditChecklistTemplateRepository =
  (): EditChecklistTemplateRepository => {
    class EditChecklistTemplateRepositoryStub
      implements EditChecklistTemplateRepository
    {
      async edit(): Promise<ChecklistTemplateModel> {
        return makeChecklistTemplateModel({
          name: "Checklist Atualizado",
          isRequired: false,
        });
      }
    }
    return new EditChecklistTemplateRepositoryStub();
  };

interface SutTypes {
  sut: DbEditChecklistTemplate;
  editChecklistTemplateRepositoryStub: EditChecklistTemplateRepository;
}

const makeSut = (): SutTypes => {
  const editChecklistTemplateRepositoryStub =
    makeEditChecklistTemplateRepository();
  const sut = new DbEditChecklistTemplate(editChecklistTemplateRepositoryStub);
  return {
    sut,
    editChecklistTemplateRepositoryStub,
  };
};

describe("DbEditChecklistTemplate", () => {
  describe("Edição com contractId", () => {
    test("Deve chamar repositório com contractId quando fornecido", async () => {
      const { sut, editChecklistTemplateRepositoryStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateRepositoryStub, "edit");
      const templateData = makeEditChecklistTemplateInput({
        contractId: "contract_123",
      });

      await sut.edit(templateData);

      expect(editSpy).toHaveBeenCalledWith(templateData);
      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "contract_123",
        })
      );
    });

    test("Deve retornar template atualizado com contractId", async () => {
      const { sut } = makeSut();
      const templateData = makeEditChecklistTemplateInput({
        contractId: "contract_123",
      });

      const result = await sut.edit(templateData);

      expect(result).toBeDefined();
      expect(result.name).toBe("Checklist Atualizado");
    });
  });

  describe("Edição sem contractId", () => {
    test("Deve chamar repositório sem contractId quando não fornecido", async () => {
      const { sut, editChecklistTemplateRepositoryStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateRepositoryStub, "edit");
      const templateData = makeEditChecklistTemplateInput();
      delete templateData.contractId;

      await sut.edit(templateData);

      expect(editSpy).toHaveBeenCalledWith(templateData);
      expect(editSpy).toHaveBeenCalledWith(
        expect.not.objectContaining({
          contractId: expect.anything(),
        })
      );
    });

    test("Deve retornar template atualizado mesmo sem contractId", async () => {
      const { sut } = makeSut();
      const templateData = makeEditChecklistTemplateInput();
      delete templateData.contractId;

      const result = await sut.edit(templateData);

      expect(result).toBeDefined();
      expect(result.name).toBe("Checklist Atualizado");
    });
  });

  describe("Tratamento de erros", () => {
    test("Deve propagar erro quando template não encontrado", async () => {
      const { sut, editChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateRepositoryStub, "edit")
        .mockRejectedValueOnce(new Error("Checklist template not found"));
      const templateData = makeEditChecklistTemplateInput();

      await expect(sut.edit(templateData)).rejects.toThrow(
        "Checklist template not found"
      );
    });

    test("Deve propagar erro quando contractId inválido", async () => {
      const { sut, editChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateRepositoryStub, "edit")
        .mockRejectedValueOnce(new Error("Invalid contractId"));
      const templateData = makeEditChecklistTemplateInput({
        contractId: "invalid_contract",
      });

      await expect(sut.edit(templateData)).rejects.toThrow("Invalid contractId");
    });

    test("Deve propagar erro quando triggerMoment inválido", async () => {
      const { sut, editChecklistTemplateRepositoryStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateRepositoryStub, "edit")
        .mockRejectedValueOnce(new Error("Invalid triggerMoment"));
      const templateData = makeEditChecklistTemplateInput({
        triggerMoment: "INVALID",
      });

      await expect(sut.edit(templateData)).rejects.toThrow("Invalid triggerMoment");
    });
  });
});



