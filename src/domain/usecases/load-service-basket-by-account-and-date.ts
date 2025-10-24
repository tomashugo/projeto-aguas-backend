import { ServiceBasketModel } from "../models/service-basket";

export interface LoadServiceBasketByAccountAndDate {
  load(accountId: string, date: Date): Promise<ServiceBasketModel | null>;
}
