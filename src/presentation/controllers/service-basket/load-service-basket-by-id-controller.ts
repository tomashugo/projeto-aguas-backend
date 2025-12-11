import {
  ok,
  serverError,
  notFound,
  badRequest,
  forbidden,
} from "../../helpers/http/http-helper";
import { type LoadServiceBasket } from "../../../domain/usecases/load-service-basket";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadServiceBasketByIdController implements Controller {
  constructor(private readonly loadServiceBasket: LoadServiceBasket) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { id, accountId, root, userContractId } = httpRequest.params;

      if (!id) {
        return badRequest(new Error("Service basket ID is required"));
      }

      const serviceBasket = await this.loadServiceBasket.load(id);

      if (!serviceBasket) {
        return notFound(new Error("Service basket not found"));
      }

      // Root users: can access any service basket
      if (root === "true") {
        return ok({ serviceBasket });
      }

      // Non-root users: can access service baskets if:
      // 1. The service basket is assigned to their account (accountId matches)
      // 2. OR the service basket belongs to their contract (contractId matches)
      const isAssignedToAccount = serviceBasket.accountId === accountId;
      const belongsToUserContract =
        userContractId && userContractId !== "" && serviceBasket.contractId === userContractId;

      if (!isAssignedToAccount && !belongsToUserContract) {
        return forbidden(
          new Error(
            "You can only access service baskets assigned to your account or belonging to your contract"
          )
        );
      }

      return ok({ serviceBasket });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
