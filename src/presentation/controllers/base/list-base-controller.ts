import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { ok, serverError } from "../../helpers/http/http-helper";
import { ListBase } from "../../../domain/usecases/list-base";

export class ListBaseController implements Controller {
  constructor(private readonly listBase: ListBase) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const contractId = httpRequest.query?.contractId as string | undefined;
      // Tratar string vazia como undefined
      const filteredContractId = contractId && contractId.trim() !== "" ? contractId : undefined;
      const bases = await this.listBase.list(filteredContractId);
      return ok({ bases });
    } catch (error) {
      console.error("Error in ListBaseController:", error);
      return serverError(error as Error);
    }
  }
}

