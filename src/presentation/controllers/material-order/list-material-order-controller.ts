import { type ListMaterialOrder } from "../../../domain/usecases/list-material-order";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListMaterialOrderController implements Controller {
  constructor(private readonly listMaterialOrder: ListMaterialOrder) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { orderId, root, userContractId } = httpRequest.params || {};
      const isRoot = root === "true";
      const contractId = userContractId || undefined;
      const materialOrders = await this.listMaterialOrder.list(
        orderId as string | undefined,
        isRoot,
        contractId
      );
      return ok({ materialOrders });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}

