import { ok, serverError, conflict } from "../../helpers/http/http-helper";
import { LoadServiceBasketByAccountAndDate } from "../../../domain/usecases/load-service-basket-by-account-and-date";
import {
  type Controller,
  type HttpRequest,
  type HttpResponse,
} from "../../protocols";
import { PlateInUseError } from "../../errors/plate-in-use-error";
import { ServiceBasketAlreadyAssignedError } from "../../errors/service-basket-already-assigned-error";

export class LoadServiceBasketController implements Controller {
  constructor(
    private readonly loadServiceBasketByAccountAndDate: LoadServiceBasketByAccountAndDate
  ) {}

  async handle(httpRequest: HttpRequest): Promise<HttpResponse> {
    try {
      const { targetAccountId: accountId, carPlate } = httpRequest.params;
      // Normalize to start of day (00:00:00.000) in Brazil timezone (America/Sao_Paulo)
      const today = new Date();
      // Get current date in Brazil timezone
      const brazilNow = new Date(
        today.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })
      );
      // Create date at midnight in Brazil timezone, then convert to UTC for database comparison
      const brazilDate = new Date(
        brazilNow.getFullYear(),
        brazilNow.getMonth(),
        brazilNow.getDate(),
        0,
        0,
        0,
        0
      );
      // Convert to UTC for database comparison (service baskets are stored in UTC)
      brazilDate.setUTCHours(0, 0, 0, 0);

      const serviceBasket = await this.loadServiceBasketByAccountAndDate.load(
        accountId,
        brazilDate,
        carPlate
      );

      return ok({ serviceBasket });
    } catch (error) {
      if (error instanceof PlateInUseError) {
        return conflict(error);
      }
      if (error instanceof ServiceBasketAlreadyAssignedError) {
        return conflict(error);
      }
      return serverError(error as Error);
    }
  }
}
