import { type ListServiceBasket } from "../../../domain/usecases/list-service-basket";
import { ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListServiceBasketController implements Controller {
  constructor(private readonly listServiceBasket: ListServiceBasket) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { userContractId, root } = httpRequest.params;

      // Root users: can access all service baskets (no contractId filter)
      if (root === "true") {
        const serviceBaskets = await this.listServiceBasket.list();
        return ok({ serviceBaskets });
      }

      // Non-root admin users: automatically filter by their contractId
      const serviceBaskets = await this.listServiceBasket.list(userContractId);
      return ok({ serviceBaskets });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
