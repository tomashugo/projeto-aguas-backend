import { ok, serverError } from "../../helpers/http/http-helper";
import { notFound } from "../../helpers/http/http-helper";
import { type LoadContract } from "../../../domain/usecases/load-contract";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadContractController implements Controller {
  constructor(private readonly loadContract: LoadContract) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id } = httpRequest.params;
      if (!id) {
        return notFound(new Error("Contract ID is required"));
      }
      const contract = await this.loadContract.load(id);
      if (!contract) {
        return notFound(new Error("Contract not found"));
      }
      return ok({ contract });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
