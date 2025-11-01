import { type ListMaterial } from "../../../domain/usecases/list-material";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListMaterialController implements Controller {
  constructor(private readonly listMaterial: ListMaterial) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId } = httpRequest.params;
      const materials = await this.listMaterial.list(filterContractId);
      return ok({ materials });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

