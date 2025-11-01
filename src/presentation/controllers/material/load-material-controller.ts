import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadMaterial } from "../../../domain/usecases/load-material";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadMaterialController implements Controller {
  constructor(private readonly loadMaterial: LoadMaterial) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return badRequest(new Error("Material ID is required"));
      }
      const material = await this.loadMaterial.load(id);
      if (!material) {
        return notFound(new Error("Material not found"));
      }
      return ok({ material });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

