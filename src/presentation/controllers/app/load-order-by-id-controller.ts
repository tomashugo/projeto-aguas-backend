import {
  ok,
  serverError,
  notFound,
  badRequest,
} from "../../helpers/http/http-helper";
import { type LoadOrderByContract } from "../../../domain/usecases/load-order-by-contract";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadOrderByIdController implements Controller {
  constructor(private readonly loadOrderByContract: LoadOrderByContract) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, contractId } = httpRequest.params;
      
      if (!id) {
        return badRequest(new Error("Order ID is required"));
      }
      
      if (!contractId) {
        return badRequest(new Error("Contract ID is required"));
      }
      
      const order = await this.loadOrderByContract.load(id, contractId);
      
      if (!order) {
        return notFound(new Error("Order not found or does not belong to your contract"));
      }
      
      return ok({ order });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
