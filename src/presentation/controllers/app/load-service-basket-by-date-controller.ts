import { ok, serverError, conflict } from "../../helpers/http/http-helper";
import { LoadServiceBasketByAccountAndDate } from "../../../domain/usecases/load-service-basket-by-account-and-date";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { PlateInUseError } from "../../errors/plate-in-use-error";

export class LoadServiceBasketByDateController implements Controller {
  constructor(
    private readonly loadServiceBasketByAccountAndDate: LoadServiceBasketByAccountAndDate
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { accountId, plannedDate, carPlate } = httpRequest.params;

      // Convert YYYY-MM-DD to YYYY-MM-DDT00:00:00.000Z
      const date = new Date(`${plannedDate}T00:00:00.000Z`);

      const serviceBasket = await this.loadServiceBasketByAccountAndDate.load(
        accountId,
        date,
        carPlate
      );

      return ok({ serviceBasket });
    } catch (error) {
      if (error instanceof PlateInUseError) {
        return conflict(error);
      }
      return serverError(error as Error);
    }
  }
}
