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
      const { filterContractId, contractId, root } = httpRequest.params;

      // Root users: can access all service baskets (no contractId filter)
      if (root === 'true') {
        const serviceBaskets = await this.listServiceBasket.list();
        return ok({ serviceBaskets });
      }

      // Non-root users: must use contractId param and validate it matches their contract
      if (!contractId) {
        return badRequest(
          new Error("ContractId parameter is required for non-root users")
        );
      }

      if (filterContractId && contractId !== filterContractId) {
        return badRequest(
          new Error("You can only access service baskets for your own contract")
        );
      }

      const serviceBaskets = await this.listServiceBasket.list(contractId);
      return ok({ serviceBaskets });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
