import { type LoadBdi } from "../../../domain/usecases/load-bdi";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadBdiController implements Controller {
  constructor(private readonly loadBdi: LoadBdi) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { contractId } = httpRequest.params;
      const orders = await this.loadBdi.load(contractId);
      return ok({ orders });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
