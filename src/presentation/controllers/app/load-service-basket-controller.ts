import { ok, serverError } from "../../helpers/http/http-helper";
import { LoadServiceBasketByAccountAndDate } from "../../../domain/usecases/load-service-basket-by-account-and-date";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";

export class LoadServiceBasketController implements Controller {
  constructor(
    private readonly loadServiceBasketByAccountAndDate: LoadServiceBasketByAccountAndDate
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountId } = httpRequest.params;
      // Normalize to start of day (00:00:00.000) in UTC for exact date comparison
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      const serviceBasket = await this.loadServiceBasketByAccountAndDate.load(
        accountId,
        today
      );

      return ok({ serviceBasket });
    } catch (error) {
      return serverError(error as Error);
    }
  }
}
