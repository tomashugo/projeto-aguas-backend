import { EditChecklistTemplateController } from "./edit-checklist-template-controller";
import { EditChecklistTemplate } from "../../../domain/usecases/edit-checklist-template";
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

const makeEditChecklistTemplate = (): EditChecklistTemplate => {
  class EditChecklistTemplateStub implements EditChecklistTemplate {
    async edit(): Promise<ChecklistTemplateModel> {
      return makeChecklistTemplateModel();
    }
  }
  return new EditChecklistTemplateStub();
};

interface SutTypes {
  sut: EditChecklistTemplateController;
  editChecklistTemplateStub: EditChecklistTemplate;
}

const makeSut = (): SutTypes => {
  const editChecklistTemplateStub = makeEditChecklistTemplate();
  const sut = new EditChecklistTemplateController(editChecklistTemplateStub);
  return {
    sut,
    editChecklistTemplateStub,
  };
};

const makeFakeRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  params: {
    userContractId: "user_contract_id",
    root: "false",
  },
  body: {
    id: "any_template_id",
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

describe("EditChecklistTemplateController", () => {
  describe("Edição de Template - Usuário Root", () => {
    test("Deve retornar 200 com template editado quando usuário é root", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "true",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toBeDefined();
      expect(httpResponse.body.id).toBeDefined();
    });

    test("Deve permitir root atualizar contractId quando fornecido no body", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "true",
        },
        body: {
          id: "any_template_id",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          contractId: "new_contract_id",
          fields: [
            {
              label: "Veículo está limpo?",
              fieldType: "BOOLEAN",
              order: 1,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "any_template_id",
          name: "Checklist Atualizado",
          contractId: "new_contract_id",
        })
      );
    });

    test("Deve permitir root atualizar contractId para undefined quando não fornecido", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "true",
        },
        body: {
          id: "any_template_id",
          name: "Checklist Atualizado",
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
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "any_template_id",
          contractId: undefined,
        })
      );
    });

    test("Deve ignorar userContractId quando root fornece contractId no body", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id_ignored",
          root: "true",
        },
        body: {
          id: "any_template_id",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          contractId: "body_contract_id",
          fields: [
            {
              label: "Veículo está limpo?",
              fieldType: "BOOLEAN",
              order: 1,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "body_contract_id",
        })
      );
      expect(editSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "user_contract_id_ignored",
        })
      );
    });
  });

  describe("Edição de Template - Usuário Não-Root", () => {
    test("Deve retornar 200 com template editado quando usuário não é root", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "false",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(200);
      expect(httpResponse.body).toBeDefined();
    });

    test("Deve ignorar contractId do body e usar userContractId quando usuário não é root", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "false",
        },
        body: {
          id: "any_template_id",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          contractId: "attempted_contract_id_change",
          fields: [
            {
              label: "Veículo está limpo?",
              fieldType: "BOOLEAN",
              order: 1,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "user_contract_id",
        })
      );
      expect(editSpy).not.toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "attempted_contract_id_change",
        })
      );
    });

    test("Deve usar userContractId mesmo quando contractId não é fornecido no body", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "false",
        },
        body: {
          id: "any_template_id",
          name: "Checklist Atualizado",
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
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          contractId: "user_contract_id",
        })
      );
    });
  });

  describe("Validações", () => {
    test("Deve retornar 400 quando id não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [{ label: "Campo", fieldType: "BOOLEAN", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("id");
    });

    test("Deve retornar 400 quando name não é fornecido", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          id: "any_template_id",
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
          id: "any_template_id",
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
          id: "any_template_id",
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("fields");
    });

    test("Deve retornar 400 quando fields não é um array", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          id: "any_template_id",
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: "not_an_array",
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("fields");
    });

    test("Deve retornar 400 quando campo não tem label", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          id: "any_template_id",
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [{ fieldType: "BOOLEAN", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("label");
    });

    test("Deve retornar 400 quando campo não tem fieldType", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          id: "any_template_id",
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [{ label: "Campo", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toContain("fieldType");
    });

    test("Deve retornar 400 quando campo LIST não tem options", async () => {
      const { sut } = makeSut();
      const httpRequest = makeFakeRequest({
        body: {
          id: "any_template_id",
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
    test("Deve retornar 500 quando usecase lança exceção genérica", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateStub, "edit")
        .mockRejectedValueOnce(new Error("Database error"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(500);
    });

    test("Deve retornar 400 quando template não é encontrado", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateStub, "edit")
        .mockRejectedValueOnce(new Error("Checklist template not found"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("Checklist template not found");
    });

    test("Deve retornar 400 quando triggerMoment é inválido", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateStub, "edit")
        .mockRejectedValueOnce(new Error("Invalid triggerMoment"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("Invalid triggerMoment");
    });

    test("Deve retornar 400 quando contractId é inválido", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateStub, "edit")
        .mockRejectedValueOnce(new Error("Invalid contractId"));
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "true",
        },
        body: {
          id: "any_template_id",
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          contractId: "invalid_contract_id",
          fields: [{ label: "Campo", fieldType: "BOOLEAN", order: 1 }],
        },
      });

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("Invalid contractId");
    });

    test("Deve retornar 400 quando há campos obrigatórios faltando nas respostas", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateStub, "edit")
        .mockRejectedValueOnce(new Error("Missing required field responses"));
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe("Missing required field responses");
    });

    test("Deve retornar 400 quando campo de resposta não pertence ao template", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      jest
        .spyOn(editChecklistTemplateStub, "edit")
        .mockRejectedValueOnce(
          new Error("Invalid field response: field does not belong to this template")
        );
      const httpRequest = makeFakeRequest();

      const httpResponse = await sut.handle(httpRequest);

      expect(httpResponse.statusCode).toBe(400);
      expect(httpResponse.body.message).toBe(
        "Invalid field response: field does not belong to this template"
      );
    });
  });

  describe("Casos Especiais", () => {
    test("Deve tratar isRequired como false quando não fornecido", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "any_template_id",
          name: "Checklist",
          triggerMoment: "SHIFT_START",
          fields: [{ label: "Campo", fieldType: "BOOLEAN", order: 1 }],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          isRequired: false,
        })
      );
    });

    test("Deve passar todos os campos corretamente para o usecase", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        params: {
          userContractId: "user_contract_id",
          root: "true",
        },
        body: {
          id: "template_123",
          name: "Checklist Completo",
          triggerMoment: "AFTER_SERVICE",
          isRequired: false,
          contractId: "contract_456",
          fields: [
            {
              label: "Campo 1",
              fieldType: "TEXT",
              order: 1,
            },
            {
              label: "Campo 2",
              fieldType: "LIST",
              options: ["Opção 1", "Opção 2"],
              order: 2,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith({
        id: "template_123",
        name: "Checklist Completo",
        triggerMoment: "AFTER_SERVICE",
        isRequired: false,
        contractId: "contract_456",
        fields: [
          {
            label: "Campo 1",
            fieldType: "TEXT",
            order: 1,
          },
          {
            label: "Campo 2",
            fieldType: "LIST",
            options: ["Opção 1", "Opção 2"],
            order: 2,
          },
        ],
      });
    });
  });

  describe("Edição de Campos - Prevenção de Duplicação", () => {
    test("Deve passar campos com IDs quando fornecidos para evitar duplicação", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "template_with_fields",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [
            {
              id: "field_1",
              label: "Campo 1 Atualizado",
              fieldType: "BOOLEAN",
              order: 1,
            },
            {
              id: "field_2",
              label: "Campo 2 Atualizado",
              fieldType: "TEXT",
              order: 2,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fields: expect.arrayContaining([
            expect.objectContaining({
              id: "field_1",
              label: "Campo 1 Atualizado",
            }),
            expect.objectContaining({
              id: "field_2",
              label: "Campo 2 Atualizado",
            }),
          ]),
        })
      );
    });

    test("Deve passar campos sem IDs para permitir match por ordem", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "template_with_fields",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [
            {
              label: "Campo 1 Atualizado",
              fieldType: "BOOLEAN",
              order: 1,
            },
            {
              label: "Campo 2 Atualizado",
              fieldType: "TEXT",
              order: 2,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fields: expect.arrayContaining([
            expect.objectContaining({
              label: "Campo 1 Atualizado",
              fieldType: "BOOLEAN",
              order: 1,
            }),
            expect.objectContaining({
              label: "Campo 2 Atualizado",
              fieldType: "TEXT",
              order: 2,
            }),
          ]),
        })
      );
      // Verificar que os campos não têm IDs
      const callArgs = editSpy.mock.calls[0][0];
      expect(callArgs.fields[0]).not.toHaveProperty("id");
      expect(callArgs.fields[1]).not.toHaveProperty("id");
    });

    test("Deve passar campos mistos (com e sem IDs) corretamente", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "template_with_fields",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [
            {
              id: "field_1",
              label: "Campo 1 Atualizado",
              fieldType: "BOOLEAN",
              order: 1,
            },
            {
              label: "Campo Novo",
              fieldType: "TEXT",
              order: 2,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fields: expect.arrayContaining([
            expect.objectContaining({
              id: "field_1",
              label: "Campo 1 Atualizado",
            }),
            expect.objectContaining({
              label: "Campo Novo",
            }),
          ]),
        })
      );
      // Verificar que o segundo campo não tem ID
      const callArgs = editSpy.mock.calls[0][0];
      expect(callArgs.fields[1]).not.toHaveProperty("id");
    });

    test("Deve manter a ordem dos campos ao passar para o usecase", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "template_with_fields",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [
            {
              label: "Primeiro Campo",
              fieldType: "BOOLEAN",
              order: 1,
            },
            {
              label: "Segundo Campo",
              fieldType: "TEXT",
              order: 2,
            },
            {
              label: "Terceiro Campo",
              fieldType: "LIST",
              options: ["Opção 1"],
              order: 3,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      const callArgs = editSpy.mock.calls[0][0];
      expect(callArgs.fields).toHaveLength(3);
      expect(callArgs.fields[0].order).toBe(1);
      expect(callArgs.fields[1].order).toBe(2);
      expect(callArgs.fields[2].order).toBe(3);
    });

    test("Deve passar campos com options quando fieldType é LIST", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "template_with_fields",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [
            {
              label: "Campo LIST",
              fieldType: "LIST",
              options: ["Opção 1", "Opção 2", "Opção 3"],
              order: 1,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      expect(editSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          fields: expect.arrayContaining([
            expect.objectContaining({
              label: "Campo LIST",
              fieldType: "LIST",
              options: ["Opção 1", "Opção 2", "Opção 3"],
              order: 1,
            }),
          ]),
        })
      );
    });

    test("Deve passar campos com options vazias quando fieldType não é LIST", async () => {
      const { sut, editChecklistTemplateStub } = makeSut();
      const editSpy = jest.spyOn(editChecklistTemplateStub, "edit");
      const httpRequest = makeFakeRequest({
        body: {
          id: "template_with_fields",
          name: "Checklist Atualizado",
          triggerMoment: "SHIFT_START",
          isRequired: true,
          fields: [
            {
              label: "Campo BOOLEAN",
              fieldType: "BOOLEAN",
              order: 1,
            },
            {
              label: "Campo TEXT",
              fieldType: "TEXT",
              order: 2,
            },
          ],
        },
      });

      await sut.handle(httpRequest);

      const callArgs = editSpy.mock.calls[0][0];
      expect(callArgs.fields[0].fieldType).toBe("BOOLEAN");
      expect(callArgs.fields[1].fieldType).toBe("TEXT");
      // Options podem ser undefined ou array vazio para campos não-LIST
    });
  });
});

