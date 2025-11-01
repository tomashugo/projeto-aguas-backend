import { ok, serverError, badRequest } from "../../helpers/http/http-helper";
import { type EditMaterial } from "../../../domain/usecases/edit-material";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class EditMaterialController implements Controller {
  constructor(private readonly editMaterial: EditMaterial) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const materialData = httpRequest.body;
      if (!materialData || !materialData.id) {
        return badRequest(new Error("Material ID is required"));
      }
      const material = await this.editMaterial.edit(materialData);
      return ok({ material });
    } catch (error) {
      console.error("Erro no EditMaterialController:", error);
      if (
        error instanceof Error &&
        (error.message === "Material ID is required" ||
          error.message === "Material name already in use for this contract" ||
          error.message === "Material not found" ||
          error.message === "Contract not found" ||
          error.message.includes("Erro ao atualizar material"))
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

