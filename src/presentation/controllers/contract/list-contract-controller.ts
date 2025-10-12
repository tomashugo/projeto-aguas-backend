import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListContract } from "../../../domain/usecases/list-contract";

export class ListContractController implements Controller {
  constructor(private readonly listContract: ListContract) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contracts = await this.listContract.list();
      return ok({ contracts });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
