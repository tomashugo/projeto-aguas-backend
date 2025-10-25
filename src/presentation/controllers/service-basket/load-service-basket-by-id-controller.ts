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
      const { id, accountId, root } = httpRequest.params;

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

      // Non-root users: can only access service baskets where accountId matches their user ID
      if (serviceBasket.accountId !== accountId) {
        return forbidden(
          new Error(
            "You can only access service baskets assigned to your account"
          )
        );
      }

      return ok({ serviceBasket });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
