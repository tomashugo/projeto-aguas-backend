import { ServiceBasketModel } from "../../../../domain/models/service-basket";

export interface CheckShiftStartedRepository {
  checkShiftStarted(
    accountId: string,
    date: Date
  ): Promise<ServiceBasketModel | null>;
}
