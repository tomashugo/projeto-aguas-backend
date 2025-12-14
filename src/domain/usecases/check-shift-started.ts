import { ServiceBasketModel } from "../models/service-basket";

export interface CheckShiftStartedResult {
  shiftStarted: boolean;
  serviceBasket: ServiceBasketModel | null;
}

export interface CheckShiftStarted {
  check(accountId: string, date: Date): Promise<CheckShiftStartedResult>;
}
