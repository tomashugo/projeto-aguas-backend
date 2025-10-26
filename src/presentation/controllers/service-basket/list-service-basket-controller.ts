import { type ListServiceBasket } from "../../../domain/usecases/list-service-basket";
import { badRequest, ok, serverError } from "../../helpers/http/http-helper";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class ListServiceBasketController implements Controller {
  constructor(private readonly listServiceBasket: ListServiceBasket) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { filterContractId, targetContractId, root } = httpRequest.params;

      // Root users: can access all service baskets (no contractId filter)
      if (root === "true") {
        const serviceBaskets = await this.listServiceBasket.list();
        return ok({ serviceBaskets });
      }

      // Non-root users: must use targetContractId param and validate it matches their contract
      if (!targetContractId) {
        return badRequest(
          new Error("targetContractId parameter is required for non-root users")
        );
      }

      if (filterContractId && targetContractId !== filterContractId) {
        return badRequest(
          new Error("You can only access service baskets for your own contract")
        );
      }

      const serviceBaskets = await this.listServiceBasket.list(
        targetContractId
      );
      return ok({ serviceBaskets });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
