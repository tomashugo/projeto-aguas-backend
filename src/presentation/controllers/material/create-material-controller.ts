import { type CreateMaterial } from "../../../domain/usecases/create-material";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class CreateMaterialController implements Controller {
  constructor(private readonly createMaterial: CreateMaterial) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { name, contractId, description, unit } = httpRequest.body;
      if (!name || !contractId) {
        return badRequest(new Error("name and contractId are required"));
      }
      const material = await this.createMaterial.create({
        name,
        contractId,
        description: description ?? null,
        unit: unit ?? null,
      });
      return ok(material);
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message === "Invalid contractId" ||
          error.message === "Material name already in use for this contract")
      ) {
        return badRequest(error);
      }
      return serverError(error as Error);
    }
  }
}

